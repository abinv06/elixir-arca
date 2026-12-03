import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { repo } from '../repo.js';
import { supabaseAdmin } from '../supabase.js';
import { signToken, requireAdmin } from '../middleware/auth.js';
import { bookIndiaShipment, getConfiguredIndiaPartner } from '../services/shipping.js';
import { refundGatewayPayment } from './orders.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Only JPEG, PNG, WebP, or AVIF images are permitted.'));
  },
});

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { identifier, email, password } = req.body || {};
    const loginId = identifier || email;
    if (!loginId || !password) {
      return res.status(400).json({ error: 'User ID (or email) and password are required.' });
    }
    const admin = await repo.verifyAdmin(loginId, password);
    if (!admin) {
      return res.status(401).json({ error: 'Invalid admin User ID or password.' });
    }
    const token = signToken(
      { role: 'admin', email: admin.email, userId: admin.userId, name: admin.name },
      60 * 60 * 24
    );
    res.json({ token, admin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/account', requireAdmin, async (req, res) => {
  try {
    const result = await repo.changeAdminCredentials(req.admin.email, req.body || {});
    if (result.error) return res.status(400).json({ error: result.error });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/dashboard', requireAdmin, async (_req, res) => {
  try {
    const data = await repo.getAdminDashboard();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/upload', requireAdmin, upload.array('images', 8), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) return res.json({ urls: [] });

    const urls = [];
    for (const file of files) {
      const ext = path.extname(file.originalname) || '.jpg';
      const filename = `ea-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;

      if (supabaseAdmin) {
        const { error } = await supabaseAdmin.storage
          .from('product-images')
          .upload(filename, file.buffer, {
            contentType: file.mimetype,
            upsert: false,
          });
        if (error) throw new Error(`Supabase Storage upload failed: ${error.message}`);
        const { data: pub } = supabaseAdmin.storage
          .from('product-images')
          .getPublicUrl(filename);
        urls.push(pub.publicUrl);
      } else {
        fs.writeFileSync(path.join(UPLOAD_DIR, filename), file.buffer);
        urls.push(`/uploads/${filename}`);
      }
    }

    res.json({ urls });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/products', requireAdmin, async (_req, res) => {
  try {
    const data = await repo.adminGetProductsAndCategories();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/products', requireAdmin, async (req, res) => {
  try {
    const payload = req.body || {};
    if (!payload.name || !payload.categoryId || !payload.priceInr) {
      return res.status(400).json({ error: 'Name, category, and INR price are required.' });
    }
    const product = await repo.adminCreateProduct(payload);
    res.status(201).json({ product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/products/:id', requireAdmin, async (req, res) => {
  try {
    const product = await repo.adminUpdateProduct(req.params.id, req.body || {});
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/products/:id', requireAdmin, async (req, res) => {
  try {
    const ok = await repo.adminDeleteProduct(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Product not found.' });
    res.json({ success: true, removedId: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/categories', requireAdmin, async (req, res) => {
  try {
    const { name, description, image } = req.body || {};
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Category name is required.' });
    }
    const category = await repo.adminCreateCategory({ name, description, image });
    res.status(201).json({ category });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/categories/:id', requireAdmin, async (req, res) => {
  try {
    const category = await repo.adminUpdateCategory(req.params.id, req.body || {});
    if (!category) return res.status(404).json({ error: 'Category not found.' });
    res.json({ category });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/categories/:id', requireAdmin, async (req, res) => {
  try {
    const ok = await repo.adminDeleteCategory(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Category not found.' });
    res.json({ success: true, removedId: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/orders', requireAdmin, async (req, res) => {
  try {
    const orders = await repo.adminGetOrders(req.query);
    res.json({ orders, shippingPartner: getConfiguredIndiaPartner() || 'manual' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/orders/:id/book-india-shipment', requireAdmin, async (req, res) => {
  try {
    const orders = await repo.adminGetOrders({});
    const order = orders.find((o) => o.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    const booking = await bookIndiaShipment(order);
    const updated = await repo.adminUpdateOrderStatus(order.id, {
      orderStatus: 'Shipped',
      trackingNumber: booking.trackingNumber,
      courier: booking.courier,
      note: booking.note,
    });
    res.json({ order: updated, booking });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/orders/:id/status', requireAdmin, async (req, res) => {
  try {
    const { orderStatus, trackingNumber, courier, note } = req.body || {};
    const validStatuses = ['Placed', 'Confirmed', 'Crafted & Packed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(orderStatus)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }
    const order = await repo.adminUpdateOrderStatus(req.params.id, {
      orderStatus,
      trackingNumber,
      courier,
      note,
    });
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/orders/:id/return', requireAdmin, async (req, res) => {
  try {
    const { status, adminNote } = req.body || {};
    const validReturnStatuses = [
      'Requested',
      'Approved',
      'Pickup Scheduled',
      'Refunded',
      'Completed',
      'Rejected',
    ];
    if (!validReturnStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid return status.' });
    }
    let finalNote = adminNote || '';
    if (status === 'Refunded') {
      const orders = await repo.adminGetOrders({});
      const targetOrder = orders.find((o) => o.id === req.params.id);
      if (targetOrder) {
        const gatewayRefundRef = await refundGatewayPayment(targetOrder);
        if (gatewayRefundRef) {
          finalNote = finalNote ? `${finalNote} (${gatewayRefundRef})` : gatewayRefundRef;
        }
      }
    }
    const order = await repo.adminUpdateReturnStatus(req.params.id, {
      status,
      adminNote: finalNote,
    });
    if (!order) return res.status(404).json({ error: 'Order or return request not found.' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/coupons', requireAdmin, async (_req, res) => {
  try {
    const coupons = await repo.adminGetCoupons();
    res.json({ coupons });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/coupons', requireAdmin, async (req, res) => {
  try {
    const { code, value } = req.body || {};
    if (!code || !value) {
      return res.status(400).json({ error: 'Coupon code and value are required.' });
    }
    const result = await repo.adminCreateCoupon(req.body);
    if (result.error) return res.status(400).json(result);
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/coupons/:id', requireAdmin, async (req, res) => {
  try {
    const coupon = await repo.adminUpdateCoupon(req.params.id, req.body || {});
    if (!coupon) return res.status(404).json({ error: 'Coupon not found.' });
    res.json({ coupon });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/coupons/:id', requireAdmin, async (req, res) => {
  try {
    const ok = await repo.adminDeleteCoupon(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Coupon not found.' });
    res.json({ success: true, removedId: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/contacts', requireAdmin, async (_req, res) => {
  try {
    const contacts = await repo.adminGetContacts();
    res.json({ contacts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/contacts/:id', requireAdmin, async (req, res) => {
  try {
    const contact = await repo.adminUpdateContact(req.params.id, req.body?.status);
    if (!contact) return res.status(404).json({ error: 'Inquiry not found.' });
    res.json({ contact });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/contacts/:id', requireAdmin, async (req, res) => {
  try {
    const ok = await repo.adminDeleteContact(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Inquiry not found.' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

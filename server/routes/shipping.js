import express from 'express';
import {
  checkIndiaPincodeServiceability,
  getConfiguredIndiaPartner,
} from '../services/shipping.js';
import { repo } from '../repo.js';

const router = express.Router();

// Public India PIN code serviceability & ETA endpoint
router.get('/serviceability', async (req, res) => {
  try {
    const { pincode, cod = '0' } = req.query;
    const result = await checkIndiaPincodeServiceability(pincode, cod === '1' || cod === 'true');
    if (!result.serviceable) {
      return res.status(400).json(result);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin / Checkout status check for configured India delivery partner
router.get('/status', (_req, res) => {
  const partner = getConfiguredIndiaPartner();
  res.json({
    region: 'India',
    configured: Boolean(partner),
    partner: partner || 'manual',
    supportedPartners: ['Shiprocket (Delhivery, BlueDart, DTDC, Xpressbees)', 'Delhivery One'],
  });
});

// Courier Tracking Webhook (Shiprocket / Delhivery status sync)
router.post('/webhook', async (req, res) => {
  try {
    const expectedSecret = process.env.SHIPPING_WEBHOOK_SECRET;
    if (expectedSecret) {
      const provided = req.headers['x-api-key'] || req.headers['x-webhook-secret'] || '';
      if (provided !== expectedSecret) {
        return res.status(401).json({ error: 'Invalid shipping webhook secret.' });
      }
    }

    const body = req.body || {};
    const orderId = body.order_id || body.Shipment?.ReferenceNo || body.refnum;
    const rawStatus = String(
      body.current_status || body.Shipment?.Status?.Status || body.status || ''
    ).toLowerCase();
    const awb = body.awb || body.awb_code || body.Shipment?.AWB || '';

    if (!orderId) {
      return res.status(400).json({ error: 'Missing order_id in webhook payload.' });
    }

    let mappedStatus = 'Shipped';
    if (rawStatus.includes('deliver')) mappedStatus = 'Delivered';
    else if (rawStatus.includes('cancel')) mappedStatus = 'Cancelled';
    else if (rawStatus.includes('pack') || rawStatus.includes('manifest')) mappedStatus = 'Crafted & Packed';

    const updated = await repo.adminUpdateOrderStatus(orderId, {
      orderStatus: mappedStatus,
      trackingNumber: awb || undefined,
      note: `Live courier update: ${body.current_status || rawStatus || mappedStatus}`,
    });

    res.json({ received: true, orderId, mappedStatus, updated: Boolean(updated) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

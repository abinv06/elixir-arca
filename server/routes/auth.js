import express from 'express';
import { repo } from '../repo.js';
import { signToken, requireUser } from '../middleware/auth.js';

const router = express.Router();

function normalizePhone(countryCode = '+91', phone = '') {
  const cc = String(countryCode).trim().startsWith('+')
    ? String(countryCode).trim()
    : `+${String(countryCode).replace(/\D/g, '')}`;
  const digits = String(phone).replace(/\D/g, '');
  return { cc, digits, fullPhone: `${cc}${digits}` };
}

// Create new customer account (User ID, Password, Name, Contact No. & Delivery Address)
router.post('/register', async (req, res) => {
  try {
    const {
      userId,
      password,
      name,
      countryCode = '+91',
      phone,
      email = '',
      address = {},
    } = req.body || {};

    if (!userId || !/^[a-zA-Z0-9_.-]{3,32}$/.test(String(userId).trim())) {
      return res.status(400).json({
        error: 'User ID must be 3–32 characters using letters, numbers, dots, _ or -.',
      });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }

    const { cc, digits, fullPhone } = normalizePhone(countryCode, phone);
    if (digits.length < 6 || digits.length > 15) {
      return res.status(400).json({ error: 'Please enter a valid delivery contact number.' });
    }

    if (!address || !address.line1 || !address.city || !address.country) {
      return res.status(400).json({
        error: 'Complete delivery address (street, city, and country) is required.',
      });
    }

    const result = await repo.registerCustomer({
      userId,
      password,
      name,
      countryCode: cc,
      localNumber: digits,
      fullPhone,
      email,
      address,
    });

    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    const token = signToken({
      role: 'user',
      id: result.user.id,
      userId: result.user.userId,
      phone: result.user.phone,
      name: result.user.name,
    });

    res.status(201).json({ success: true, token, user: result.user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Sign in existing customer with User ID + Password
router.post('/login', async (req, res) => {
  try {
    const { userId, password } = req.body || {};
    if (!userId || !password) {
      return res.status(400).json({ error: 'User ID and password are required.' });
    }

    const user = await repo.loginCustomer(userId, password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid User ID or password.' });
    }

    const token = signToken({
      role: 'user',
      id: user.id,
      userId: user.userId,
      phone: user.phone,
      name: user.name,
    });

    res.json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Forgot Password: verify User ID + registered Delivery Contact No. and set new password
router.post('/forgot-password', async (req, res) => {
  try {
    const { userId, countryCode = '+91', phone, newPassword } = req.body || {};
    const { digits, fullPhone } = normalizePhone(countryCode, phone);
    if (!userId || digits.length < 6 || !newPassword) {
      return res.status(400).json({
        error: 'User ID, registered contact number, and new password are required.',
      });
    }
    const result = await repo.resetCustomerPassword({
      userId,
      fullPhone,
      localDigits: digits,
      newPassword,
    });
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }
    res.json({
      success: true,
      message: 'Password reset successfully. You can now sign in with your new password.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireUser, async (req, res) => {
  try {
    const user = await repo.getCustomerById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/profile', requireUser, async (req, res) => {
  try {
    const updated = await repo.updateCustomerProfile(req.user.id, req.body || {});
    if (!updated) return res.status(404).json({ error: 'User not found' });
    res.json({ user: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Persistent shopping cart synced with Supabase
router.get('/cart', requireUser, async (req, res) => {
  try {
    const items = await repo.getCustomerCart(req.user.id);
    res.json({ items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/cart', requireUser, async (req, res) => {
  try {
    const items = await repo.saveCustomerCart(req.user.id, req.body?.items || []);
    res.json({ items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

import express from 'express';
import { repo } from '../repo.js';
import { requireUser } from '../middleware/auth.js';

const router = express.Router();

const PAYMENT_GATEWAYS = [
  {
    id: 'upi',
    name: 'UPI Instant Pay',
    provider: 'Razorpay / NPCI UPI',
    regions: ['IN'],
    currencies: ['INR'],
    badge: 'Zero Fee • Instant',
    description: 'Pay via Google Pay, PhonePe, Paytm, BHIM or any UPI ID / QR.',
    methods: ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'],
  },
  {
    id: 'razorpay',
    name: 'Razorpay (Cards / NetBanking)',
    provider: 'Razorpay',
    regions: ['IN', 'INTL'],
    currencies: ['INR'],
    badge: 'India & Global Cards • INR (₹)',
    description: 'Visa, Mastercard, RuPay, Amex & NetBanking billed in Indian Rupees (₹).',
    methods: ['Visa', 'Mastercard', 'RuPay', 'NetBanking'],
  },
  {
    id: 'stripe',
    name: 'Stripe Global Checkout',
    provider: 'Stripe',
    regions: ['INTL', 'IN'],
    currencies: ['INR'],
    badge: 'Worldwide • Billed in INR (₹)',
    description: 'International Credit/Debit Cards, Apple Pay & Google Pay (charged in INR).',
    methods: ['Visa', 'Mastercard', 'Amex', 'Apple Pay', 'Google Pay'],
  },
  {
    id: 'paypal',
    name: 'PayPal Express',
    provider: 'PayPal',
    regions: ['INTL'],
    currencies: ['INR'],
    badge: 'Global • Billed in INR (₹)',
    description: 'Fast international checkout using PayPal or linked global cards in INR.',
    methods: ['PayPal Wallet', 'International Cards'],
  },
  {
    id: 'cod',
    name: 'Cash on Delivery (India)',
    provider: 'Elixir Arca Concierge COD',
    regions: ['IN'],
    currencies: ['INR'],
    badge: 'Pay at Doorstep',
    description: 'Available across 24,000+ Indian pin codes for orders up to ₹10,000.',
    methods: ['Cash / Doorstep UPI'],
  },
];

router.get('/gateways', (req, res) => {
  const { region = 'IN' } = req.query;
  const normalizedRegion = region.toUpperCase() === 'IN' ? 'IN' : 'INTL';
  const gateways = PAYMENT_GATEWAYS.filter((g) => g.regions.includes(normalizedRegion));
  res.json({ region: normalizedRegion, gateways });
});

router.post('/', requireUser, async (req, res) => {
  try {
    const { items, shippingAddress, couponCode, paymentMethodId, paymentDetails = {} } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }
    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.line1 ||
      !shippingAddress.city ||
      !shippingAddress.country
    ) {
      return res.status(400).json({ error: 'Complete shipping address is required.' });
    }

    const gateway = PAYMENT_GATEWAYS.find((g) => g.id === paymentMethodId);
    if (!gateway) {
      return res.status(400).json({ error: 'Please select a valid payment gateway.' });
    }

    const isIndia = shippingAddress.country.trim().toLowerCase() === 'india';
    if (paymentMethodId === 'cod' && !isIndia) {
      return res.status(400).json({ error: 'Cash on Delivery is available only within India.' });
    }

    const result = await repo.createOrder({
      user: req.user,
      items,
      shippingAddress,
      couponCode,
      gateway,
      paymentDetails,
    });
    if (result.error) return res.status(400).json({ error: result.error });
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', requireUser, async (req, res) => {
  try {
    const orders = await repo.getOrdersForUser(req.user);
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', requireUser, async (req, res) => {
  try {
    const order = await repo.getOrderForUser(req.params.id, req.user);
    if (!order) return res.status(404).json({ error: 'Order not found.' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/return', requireUser, async (req, res) => {
  try {
    const { reason, resolutionType = 'Refund', notes = '' } = req.body || {};
    if (!reason || !reason.trim()) {
      return res.status(400).json({ error: 'Please select or enter a return reason.' });
    }
    const result = await repo.requestReturn(req.params.id, req.user, {
      reason,
      resolutionType,
      notes,
    });
    if (result.error) {
      return res.status(result.status || 400).json({ error: result.error });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

import express from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import Stripe from 'stripe';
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
    badge: 'Zero Fee • Instant QR & VPA',
    description: 'Pay via Google Pay, PhonePe, Paytm, BHIM QR or any UPI ID.',
    methods: ['Google Pay', 'PhonePe', 'Paytm', 'BHIM UPI'],
  },
  {
    id: 'razorpay',
    name: 'Razorpay (Cards / NetBanking)',
    provider: 'Razorpay',
    regions: ['IN', 'INTL'],
    currencies: ['INR'],
    badge: 'India & Global Cards • INR (₹)',
    description: 'Visa, Mastercard, RuPay, Amex, NetBanking & Wallets billed in INR (₹).',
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

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return { client: new Razorpay({ key_id: keyId, key_secret: keySecret }), keyId, keySecret };
}

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) return null;
  return new Stripe(secretKey);
}

function validateOrderPayload(items, shippingAddress, paymentMethodId) {
  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'Your cart is empty.' };
  }
  if (
    !shippingAddress ||
    !shippingAddress.fullName ||
    !shippingAddress.line1 ||
    !shippingAddress.city ||
    !shippingAddress.country
  ) {
    return { error: 'Complete shipping address is required.' };
  }
  const gateway = PAYMENT_GATEWAYS.find((g) => g.id === paymentMethodId);
  if (!gateway) {
    return { error: 'Please select a valid payment gateway.' };
  }
  const isIndia = shippingAddress.country.trim().toLowerCase() === 'india';
  if (paymentMethodId === 'cod' && !isIndia) {
    return { error: 'Cash on Delivery is available only within India.' };
  }
  return { gateway };
}

router.get('/gateways', (req, res) => {
  const { region = 'IN' } = req.query;
  const normalizedRegion = region.toUpperCase() === 'IN' ? 'IN' : 'INTL';
  const gateways = PAYMENT_GATEWAYS.filter((g) => g.regions.includes(normalizedRegion));
  res.json({
    region: normalizedRegion,
    gateways,
    liveConfigured: {
      razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      stripe: Boolean(process.env.STRIPE_SECRET_KEY),
    },
  });
});

// Razorpay Order Creation (supports UPI QR/Apps & Cards)
router.post('/razorpay/create-order', requireUser, async (req, res) => {
  try {
    const { items, shippingAddress, couponCode, paymentMethodId = 'razorpay' } = req.body || {};
    const check = validateOrderPayload(items, shippingAddress, paymentMethodId);
    if (check.error) return res.status(400).json({ error: check.error });

    const summary = await repo.previewOrderSummary({ items, shippingAddress, couponCode });
    if (summary.error) return res.status(400).json({ error: summary.error });

    const amountPaise = Math.round(summary.totalInr * 100);
    const rzp = getRazorpayClient();

    if (!rzp) {
      return res.json({
        mode: 'sandbox',
        currency: 'INR',
        amount: amountPaise,
        totalInr: summary.totalInr,
        upiString: `upi://pay?pa=elixirarca@icici&pn=Elixir%20Arca&am=${summary.totalInr.toFixed(2)}&cu=INR&tn=Elixir%20Arca%20Rituals`,
      });
    }

    const rzpOrder = await rzp.client.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `ea_rcpt_${Date.now()}`,
      notes: {
        customerPhone: req.user.phone,
        method: paymentMethodId,
      },
    });

    res.json({
      mode: 'live',
      keyId: rzp.keyId,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      totalInr: summary.totalInr,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Razorpay HMAC-SHA256 Signature Verification + Order Persistence
router.post('/razorpay/verify', requireUser, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      items,
      shippingAddress,
      couponCode,
      paymentMethodId = 'razorpay',
    } = req.body || {};

    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(400).json({ error: 'Razorpay credentials are not configured on server.' });
    }
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Incomplete Razorpay payment verification payload.' });
    }

    const expectedSig = crypto
      .createHmac('sha256', rzp.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const valid =
      expectedSig.length === razorpay_signature.length &&
      crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(razorpay_signature));

    if (!valid) {
      return res.status(400).json({ error: 'Razorpay payment signature verification failed.' });
    }

    const check = validateOrderPayload(items, shippingAddress, paymentMethodId);
    if (check.error) return res.status(400).json({ error: check.error });

    const result = await repo.createOrder({
      user: req.user,
      items,
      shippingAddress,
      couponCode,
      gateway: check.gateway,
      paymentDetails: { hint: `Razorpay Verified (${razorpay_order_id})` },
      transactionIdOverride: razorpay_payment_id,
    });
    if (result.error) return res.status(400).json({ error: result.error });
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Stripe Checkout Session (Global & India Cards in INR)
router.post('/stripe/create-session', requireUser, async (req, res) => {
  try {
    const { items, shippingAddress, couponCode, originUrl } = req.body || {};
    const check = validateOrderPayload(items, shippingAddress, 'stripe');
    if (check.error) return res.status(400).json({ error: check.error });

    const summary = await repo.previewOrderSummary({ items, shippingAddress, couponCode });
    if (summary.error) return res.status(400).json({ error: summary.error });

    const stripe = getStripeClient();
    if (!stripe) {
      return res.json({
        mode: 'sandbox',
        currency: 'INR',
        totalInr: summary.totalInr,
      });
    }

    const baseUrl = originUrl || req.headers.origin || 'http://localhost:5000';
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: 'Elixir Arca™ Botanical Rituals Order',
              description: `${summary.lineItems.map((l) => `${l.name} x${l.quantity}`).join(', ')}`,
            },
            unit_amount: Math.round(summary.totalInr * 100),
          },
          quantity: 1,
        },
      ],
      customer_email: shippingAddress.email || undefined,
      success_url: `${baseUrl}/checkout?stripe_session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout?stripe_cancelled=1`,
    });

    res.json({
      mode: 'live',
      sessionId: session.id,
      url: session.url,
      totalInr: summary.totalInr,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/stripe/verify', requireUser, async (req, res) => {
  try {
    const { sessionId, items, shippingAddress, couponCode } = req.body || {};
    const stripe = getStripeClient();
    if (!stripe) {
      return res.status(400).json({ error: 'Stripe secret key is not configured on server.' });
    }
    if (!sessionId) {
      return res.status(400).json({ error: 'Missing Stripe session ID.' });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      return res.status(400).json({ error: 'Stripe payment has not been completed.' });
    }

    const check = validateOrderPayload(items, shippingAddress, 'stripe');
    if (check.error) return res.status(400).json({ error: check.error });

    const result = await repo.createOrder({
      user: req.user,
      items,
      shippingAddress,
      couponCode,
      gateway: check.gateway,
      paymentDetails: { hint: `Stripe Verified (${session.id})` },
      transactionIdOverride: String(session.payment_intent || session.id),
    });
    if (result.error) return res.status(400).json({ error: result.error });
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Standard / Sandbox / COD order endpoint
router.post('/', requireUser, async (req, res) => {
  try {
    const { items, shippingAddress, couponCode, paymentMethodId, paymentDetails = {} } = req.body || {};
    const check = validateOrderPayload(items, shippingAddress, paymentMethodId);
    if (check.error) return res.status(400).json({ error: check.error });

    const result = await repo.createOrder({
      user: req.user,
      items,
      shippingAddress,
      couponCode,
      gateway: check.gateway,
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

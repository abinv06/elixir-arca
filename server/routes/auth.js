import express from 'express';
import crypto from 'crypto';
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

async function dispatchSmsOtp(fullPhone, otp) {
  // 1. Twilio SMS (Global + India)
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_PHONE_NUMBER
  ) {
    const authHeader = Buffer.from(
      `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
    ).toString('base64');
    const params = new URLSearchParams({
      To: fullPhone,
      From: process.env.TWILIO_PHONE_NUMBER,
      Body: `Your Elixir Arca verification code is ${otp}. Valid for 5 minutes.`,
    });
    const resp = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      }
    );
    if (!resp.ok) {
      const errBody = await resp.text();
      throw new Error(`Twilio SMS delivery failed: ${errBody}`);
    }
    return { provider: 'twilio' };
  }

  // 2. MSG91 SMS (India & International)
  if (process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) {
    const resp = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        authkey: process.env.MSG91_AUTH_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: process.env.MSG91_TEMPLATE_ID,
        mobile: fullPhone.replace('+', ''),
        otp,
      }),
    });
    if (!resp.ok) {
      const errBody = await resp.text();
      throw new Error(`MSG91 SMS delivery failed: ${errBody}`);
    }
    return { provider: 'msg91' };
  }

  return null;
}

router.post('/send-otp', async (req, res) => {
  try {
    const { countryCode = '+91', phone } = req.body || {};
    const { cc, digits, fullPhone } = normalizePhone(countryCode, phone);

    if (digits.length < 6 || digits.length > 15) {
      return res.status(400).json({ error: 'Please enter a valid mobile number.' });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const expiresAt = Date.now() + 5 * 60 * 1000;

    await repo.saveOtp(fullPhone, {
      otp,
      countryCode: cc,
      localNumber: digits,
      expiresAt,
      attempts: 0,
    });

    const smsResult = await dispatchSmsOtp(fullPhone, otp);

    if (smsResult) {
      return res.json({
        success: true,
        phone: fullPhone,
        delivery: 'sms',
        expiresInSeconds: 300,
        message: `6-digit verification OTP sent via SMS to ${fullPhone}`,
      });
    }

    // Instant built-in OTP fallback when no external SMS provider keys are configured yet
    console.log(`[ELIXIR ARCA OTP] ${fullPhone} => ${otp}`);
    res.json({
      success: true,
      phone: fullPhone,
      delivery: 'instant',
      verificationCode: otp,
      expiresInSeconds: 300,
      message: `6-digit verification OTP generated for ${fullPhone}`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { countryCode = '+91', phone, otp, name } = req.body || {};
    const { cc, digits, fullPhone } = normalizePhone(countryCode, phone);
    const enteredOtp = String(otp || '').trim();

    if (!enteredOtp || enteredOtp.length !== 6) {
      return res.status(400).json({ error: 'Please enter the 6-digit OTP.' });
    }

    const record = await repo.getOtp(fullPhone);
    if (!record) {
      return res.status(400).json({ error: 'No OTP requested for this number. Please request a new OTP.' });
    }
    if (Date.now() > record.expiresAt) {
      return res.status(400).json({ error: 'OTP expired. Please request a new code.' });
    }
    if (record.attempts >= 5) {
      return res.status(429).json({ error: 'Too many invalid attempts. Please request a fresh OTP.' });
    }
    if (record.otp !== enteredOtp) {
      await repo.incrementOtpAttempts(fullPhone);
      return res.status(400).json({ error: 'Incorrect OTP. Please try again.' });
    }

    const user = await repo.consumeOtpAndUpsertCustomer(fullPhone, cc, digits, name);
    const token = signToken({
      role: 'user',
      id: user.id,
      phone: user.phone,
      name: user.name,
    });

    res.json({ success: true, token, user });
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

export default router;

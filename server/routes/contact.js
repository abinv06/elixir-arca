import express from 'express';
import { repo } from '../repo.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required.' });
    }
    const inquiry = await repo.createContact({ name, email, phone, subject, message });
    res.status(201).json({
      success: true,
      inquiry,
      message: 'Thank you for reaching Elixir Arca. Our botanical concierge will reply shortly.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

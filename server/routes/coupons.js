import express from 'express';
import { repo } from '../repo.js';

const router = express.Router();

router.post('/validate', async (req, res) => {
  try {
    const { code, subtotalInr = 0 } = req.body || {};
    const result = await repo.evaluateCoupon(code, Number(subtotalInr));
    if (!result.valid) {
      return res.status(400).json(result);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

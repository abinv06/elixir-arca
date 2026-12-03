import express from 'express';
import { repo } from '../repo.js';
import { requireUser } from '../middleware/auth.js';

const router = express.Router();

router.get('/store/meta', async (_req, res) => {
  try {
    const meta = await repo.getMeta();
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
    res.json(meta);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/products', async (req, res) => {
  try {
    const products = await repo.getProducts(req.query);
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/products/:id', async (req, res) => {
  try {
    const data = await repo.getProductById(req.params.id);
    if (!data) return res.status(404).json({ error: 'Product not found' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/products/:id/reviews', requireUser, async (req, res) => {
  try {
    const { rating, title, comment, country } = req.body || {};
    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5 stars.' });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({ error: 'Please write a short review comment.' });
    }

    const result = await repo.addProductReview(req.params.id, req.user, {
      rating: numericRating,
      title,
      comment,
      country,
    });
    if (!result) return res.status(404).json({ error: 'Product not found' });
    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

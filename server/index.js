import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const { readDB } = await import('./db.js');
const { SUPABASE_URL, hasSupabaseAdmin } = await import('./supabase.js');
const { default: authRoutes } = await import('./routes/auth.js');
const { default: productRoutes } = await import('./routes/products.js');
const { default: couponRoutes } = await import('./routes/coupons.js');
const { default: orderRoutes } = await import('./routes/orders.js');
const { default: contactRoutes } = await import('./routes/contact.js');
const { default: adminRoutes } = await import('./routes/admin.js');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Ensure DB initializes on boot
readDB();

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    brand: 'Elixir Arca',
    supabaseUrl: SUPABASE_URL,
    supabaseMode: hasSupabaseAdmin ? 'full_service_role' : 'public_catalog_plus_local_writes',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', productRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

// Serve built React app in production if client/dist exists
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Elixir Arca API running on http://localhost:${PORT}`);
  console.log(
    `Supabase connected (${SUPABASE_URL}) — mode: ${
      hasSupabaseAdmin ? 'FULL READ/WRITE (service_role)' : 'CATALOG READ LIVE (add SUPABASE_SERVICE_ROLE_KEY in server/.env for full Postgres writes)'
    }`
  );
});

import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const { readDB } = await import('./db.js');
const { repo } = await import('./repo.js');
const { SUPABASE_URL, hasSupabaseAdmin } = await import('./supabase.js');
const { default: authRoutes } = await import('./routes/auth.js');
const { default: productRoutes } = await import('./routes/products.js');
const { default: couponRoutes } = await import('./routes/coupons.js');
const { default: orderRoutes } = await import('./routes/orders.js');
const { default: contactRoutes } = await import('./routes/contact.js');
const { default: adminRoutes } = await import('./routes/admin.js');
const { default: shippingRoutes } = await import('./routes/shipping.js');

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);
app.disable('x-powered-by');

// Gzip / Brotli compression for faster page loads
app.use(compression());

// Security headers (CSP compatible with Google Fonts, Razorpay, Stripe, Supabase)
app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://checkout.razorpay.com',
          'https://js.stripe.com',
        ],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        connectSrc: [
          "'self'",
          SUPABASE_URL,
          'https://api.razorpay.com',
          'https://lumberjack.razorpay.com',
          'https://api.stripe.com',
          'https://checkout.stripe.com',
        ],
        frameSrc: [
          "'self'",
          'https://api.razorpay.com',
          'https://checkout.razorpay.com',
          'https://checkout.stripe.com',
          'https://js.stripe.com',
        ],
      },
    },
  })
);

const allowedOrigins = (process.env.ALLOWED_ORIGIN || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

// Rate Limiters
function getClientIp(req) {
  const rawIp =
    req.headers['x-nf-client-connection-ip'] ||
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.ip ||
    '127.0.0.1';
  return ipKeyGenerator(rawIp);
}

function createLimiter(max, error) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: getClientIp,
    validate: { ip: false, xForwardedForHeader: false },
    message: { error },
  });
}

const apiLimiter = createLimiter(250, 'Too many requests. Please slow down and try again shortly.');
const authLimiter = createLimiter(25, 'Too many authentication attempts. Please wait a few minutes.');
const adminLoginLimiter = createLimiter(12, 'Too many admin login attempts. Please wait 15 minutes.');

app.use('/api', apiLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/admin/login', adminLoginLimiter);

const isServerless = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT
);
const uploadsDir = isServerless ? '/tmp/elixir-arca-uploads' : path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use(
  '/uploads',
  express.static(uploadsDir, {
    maxAge: '7d',
    etag: true,
  })
);

// Ensure fallback DB initializes cleanly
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

// Dynamic SEO: robots.txt
app.get('/robots.txt', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Allow: /shop',
      'Allow: /product/',
      'Allow: /contact',
      'Allow: /return-policy',
      'Allow: /privacy-policy',
      'Allow: /disclaimer',
      'Disallow: /admin',
      'Disallow: /checkout',
      'Disallow: /orders',
      'Disallow: /api/',
      '',
      `Sitemap: ${baseUrl}/sitemap.xml`,
    ].join('\n')
  );
});

// Dynamic SEO: XML Sitemap backed by live Supabase catalog
function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

app.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const [{ categories }, products] = await Promise.all([repo.getMeta(), repo.getProducts()]);
    const today = new Date().toISOString().split('T')[0];

    const urls = [
      { loc: `${baseUrl}/`, changefreq: 'daily', priority: '1.0' },
      { loc: `${baseUrl}/shop`, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/contact`, changefreq: 'monthly', priority: '0.6' },
      { loc: `${baseUrl}/return-policy`, changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/privacy-policy`, changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/disclaimer`, changefreq: 'monthly', priority: '0.5' },
      ...categories.map((cat) => ({
        loc: `${baseUrl}/shop?category=${encodeURIComponent(cat.id)}`,
        changefreq: 'weekly',
        priority: '0.8',
      })),
      ...products.map((prod) => ({
        loc: `${baseUrl}/product/${encodeURIComponent(prod.id)}`,
        lastmod: (prod.createdAt || today).split('T')[0],
        changefreq: 'weekly',
        priority: '0.85',
        image: prod.images?.[0]
          ? prod.images[0].startsWith('http')
            ? prod.images[0]
            : `${baseUrl}${prod.images[0]}`
          : null,
        title: prod.name,
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    ${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : `<lastmod>${today}</lastmod>`}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${
      u.image
        ? `
    <image:image>
      <image:loc>${escapeXml(u.image)}</image:loc>
      <image:title>${escapeXml(u.title || 'Elixir Arca')}</image:title>
    </image:image>`
        : ''
    }
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.setHeader('Cache-Control', 'public, max-age=300');
    res.type('application/xml').send(xml);
  } catch (err) {
    res.status(500).type('text/plain').send('Failed to generate sitemap');
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', productRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/shipping', shippingRoutes);

function escapeAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Serve built React app with immutable asset caching + Server-Side SEO meta injection
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(
    '/assets',
    express.static(path.join(clientDist, 'assets'), {
      maxAge: '365d',
      immutable: true,
    })
  );
  app.use(
    '/images',
    express.static(path.join(clientDist, 'images'), {
      maxAge: '7d',
    })
  );
  app.use(
    express.static(clientDist, {
      maxAge: '1d',
      index: false,
    })
  );

  app.get('*', async (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    try {
      const indexPath = path.join(clientDist, 'index.html');
      let html = fs.readFileSync(indexPath, 'utf8');
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const canonical = `${baseUrl}${req.originalUrl}`;

      let seoTitle = "Elixir Arca™ — Luxury Botanical Soaps & Facial Alchemy | Nature's Finest";
      let seoDesc =
        "Shop Elixir Arca™ handcrafted cold-processed artisanal botanical soaps (Sandalwood, Saffron & Turmeric, Lavender), Miracle Oil serum, and natural lip balms. Free India shipping ₹999+ & worldwide DHL Express.";
      let seoImage = `${baseUrl}/images/miracle-oil.jpg`;
      let robots = 'index, follow, max-image-preview:large';
      let jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Elixir Arca™ Botanical Rituals',
        url: baseUrl,
        logo: `${baseUrl}/images/miracle-oil.jpg`,
        sameAs: [],
      };

      if (req.path.startsWith('/product/')) {
        const prodId = req.path.replace('/product/', '').split('/')[0];
        const found = await repo.getProductById(prodId);
        if (found?.product) {
          const p = found.product;
          seoTitle = `${p.name} — ₹${p.priceInr} | Elixir Arca™ Botanical Rituals`;
          seoDesc = p.shortDescription || p.description?.slice(0, 155) || seoDesc;
          seoImage = p.images?.[0]
            ? p.images[0].startsWith('http')
              ? p.images[0]
              : `${baseUrl}${p.images[0]}`
            : seoImage;
          jsonLd = {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: p.name,
            description: p.description || p.shortDescription,
            sku: p.sku,
            image: (p.images || []).map((img) =>
              img.startsWith('http') ? img : `${baseUrl}${img}`
            ),
            brand: { '@type': 'Brand', name: 'Elixir Arca™' },
            offers: {
              '@type': 'Offer',
              url: canonical,
              priceCurrency: 'INR',
              price: String(p.priceInr),
              availability:
                p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
            },
            ...(p.reviewCount > 0
              ? {
                  aggregateRating: {
                    '@type': 'AggregateRating',
                    ratingValue: String(p.rating),
                    reviewCount: String(p.reviewCount),
                  },
                }
              : {}),
          };
        }
      } else if (
        req.path.startsWith('/admin') ||
        req.path.startsWith('/checkout') ||
        req.path.startsWith('/orders')
      ) {
        robots = 'noindex, nofollow';
      }

      const injectedHead = `
    <link rel="canonical" href="${escapeAttr(canonical)}" />
    <script id="ea-ssr-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  </head>`;

      html = html
        .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(seoTitle)}</title>`)
        .replace(
          /<meta\s+name="description"[\s\S]*?\/>/i,
          `<meta name="description" content="${escapeAttr(seoDesc)}" />`
        )
        .replace(
          /<meta\s+name="robots"[\s\S]*?\/>/i,
          `<meta name="robots" content="${robots}" />`
        )
        .replace(
          /<meta\s+property="og:title"[\s\S]*?\/>/i,
          `<meta property="og:title" content="${escapeAttr(seoTitle)}" />`
        )
        .replace(
          /<meta\s+property="og:description"[\s\S]*?\/>/i,
          `<meta property="og:description" content="${escapeAttr(seoDesc)}" />`
        )
        .replace(
          /<meta\s+property="og:image"[\s\S]*?\/>/i,
          `<meta property="og:image" content="${escapeAttr(seoImage)}" />`
        )
        .replace(/<\/head>/i, injectedHead);

      res.setHeader('Cache-Control', 'no-cache');
      res.type('html').send(html);
    } catch {
      res.sendFile(path.join(clientDist, 'index.html'));
    }
  });
}

// Safe global error handler (avoids leaking internal stack traces)
app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

if (!isServerless) {
  app.listen(PORT, () => {
    console.log(`Elixir Arca API running on http://localhost:${PORT}`);
    console.log(
      `Supabase connected (${SUPABASE_URL}) — mode: ${
        hasSupabaseAdmin
          ? 'FULL READ/WRITE (service_role)'
          : 'CATALOG READ LIVE (add SUPABASE_SERVICE_ROLE_KEY in server/.env for full Postgres writes)'
      }`
    );
  });
}

export default app;

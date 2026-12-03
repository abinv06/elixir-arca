import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isServerless = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT
);
const DATA_DIR = isServerless ? '/tmp/elixir-arca-data' : path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

function createInitialData() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@elixirarca.com';
  const adminUserId = process.env.ADMIN_USER_ID || 'elixiradmin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ElixirAdmin@2026';

  const categories = [
    {
      id: 'artisanal-soaps',
      name: 'Artisanal Botanical Soaps',
      slug: 'artisanal-soaps',
      description: 'Cold-processed small-batch cleansing bars cured for 42 days with raw botanicals, clays, and sacred roots.',
      image: '/images/soap-sandalwood.jpg',
      displayOrder: 1,
    },
    {
      id: 'facial-alchemy',
      name: 'Facial Alchemy',
      slug: 'facial-alchemy',
      description: 'Potent cold-pressed botanical serums, barrier-restoring creams, and luminous cellular elixirs.',
      image: '/images/miracle-oil.jpg',
      displayOrder: 2,
    },
    {
      id: 'lip-cheek-rituals',
      name: 'Lip & Cheek Rituals',
      slug: 'lip-cheek-rituals',
      description: 'Velvet botanical tints and deeply restorative balms infused with damask rose, alkanet root, and kokum butter.',
      image: '/images/rose-balm.jpg',
      displayOrder: 3,
    },
    {
      id: 'ritual-gift-sets',
      name: 'Sacred Gift Coffrets',
      slug: 'ritual-gift-sets',
      description: 'Signature obsidian-and-gold keepsake sets crafted for mindful gifting across the globe.',
      image: '/images/banner-night-cream.jpg',
      displayOrder: 4,
    },
  ];

  const products = [
    {
      id: 'prod-sandalwood-soap',
      name: 'Sandalwood',
      subtitle: 'ELIXIR ARCA™ | Sandalwood Botanical Soap',
      categoryId: 'artisanal-soaps',
      categoryName: 'Artisanal Botanical Soaps',
      sku: 'EA-SOAP-001',
      priceInr: 399,
      mrpInr: 499,
      priceUsd: 12,
      mrpUsd: 16,
      weight: '115g / 4.0 oz',
      stock: 48,
      featured: true,
      bestseller: true,
      badge: 'Signature Bar',
      images: [
        '/images/soap-sandalwood.jpg',
        '/images/soap-saffron.jpg',
        '/images/soap-lavender.jpg',
      ],
      shortDescription: 'Earthy Mysore sandalwood & French pink clay cold-processed bar for calm, velvety skin.',
      description:
        'Crafted in micro-batches using traditional cold-process alchemy, our Sandalwood Botanical Soap pairs pure Mysore sandalwood heartwood powder with mineral-rich rose kaolin clay and organic shea butter. Gently purifies pores while wrapping your daily bath ritual in a meditative woody aroma.',
      ingredients: [
        'Santalum Album (Mysore Sandalwood) Powder & Essential Oil',
        'Cold-Pressed Virgin Coconut & Olive Fruit Oils',
        'Unrefined Raw Shea & Kokum Butter',
        'French Rose Kaolin Clay',
        'Vitamin E (Tocopherol)',
      ],
      howToUse:
        'Work into a creamy, aromatic lather between damp palms or with a natural konjac sponge. Massage gently onto skin for 30 seconds before rinsing with lukewarm water. Rest bar on a draining slate or wooden dish.',
      skinType: 'All Skin Types, especially Sensitive & Dry',
      rating: 4.9,
      reviewCount: 3,
      reviews: [
        {
          id: 'rev-1',
          userName: 'Ananya Sharma',
          country: 'India',
          rating: 5,
          title: 'Pure temple-grade sandalwood aroma',
          comment: 'Leaves my skin soft without any tight feeling. The packaging feels truly bespoke.',
          createdAt: '2026-11-12T10:20:00Z',
        },
        {
          id: 'rev-2',
          userName: 'Elena Vance',
          country: 'United Kingdom',
          rating: 5,
          title: 'My evening sanctuary',
          comment: 'Delivered to London in 5 days. Creamy lather and authentic woody scent.',
          createdAt: '2026-11-18T16:45:00Z',
        },
        {
          id: 'rev-3',
          userName: 'Rohan Malhotra',
          country: 'India',
          rating: 5,
          title: 'Rich lather, lasts long',
          comment: 'Cured properly so it does not melt quickly. Worth every rupee.',
          createdAt: '2026-11-24T09:15:00Z',
        },
      ],
      createdAt: '2026-10-01T08:00:00Z',
    },
    {
      id: 'prod-saffron-soap',
      name: 'Saffron, Licorice & Turmeric',
      subtitle: 'ELIXIR ARCA™ | Saffron, Licorice & Turmeric Radiance Bar',
      categoryId: 'artisanal-soaps',
      categoryName: 'Artisanal Botanical Soaps',
      sku: 'EA-SOAP-002',
      priceInr: 399,
      mrpInr: 499,
      priceUsd: 12,
      mrpUsd: 16,
      weight: '115g / 4.0 oz',
      stock: 36,
      featured: true,
      bestseller: true,
      badge: 'Brightening Ritual',
      images: [
        '/images/soap-saffron.jpg',
        '/images/soap-sandalwood.jpg',
        '/images/miracle-oil.jpg',
      ],
      shortDescription: 'Kashmiri saffron stigmas, wild licorice root & kasturi turmeric for luminous, even-toned glow.',
      description:
        'Inspired by ancient Ayurvedic radiance infusions, this golden botanical bar blends hand-harvested Kashmiri Mongra saffron with brightening Glycyrrhiza glabra (licorice) extract and non-staining Kasturi turmeric. Visibly revives dullness and leaves skin supple and glowing.',
      ingredients: [
        'Crocus Sativus (Kashmiri Saffron) Infusion',
        'Glycyrrhiza Glabra (Licorice) Root Extract',
        'Curcuma Aromatica (Kasturi Manjal) Wild Turmeric',
        'Sweet Almond & Cold-Pressed Jojoba Oil',
        'Raw Wildflower Honey & Kokum Butter',
      ],
      howToUse:
        'Lather onto damp face and body in gentle circular strokes. Allow the botanical actives to rest on skin for 45 seconds as a mini-mask before rinsing.',
      skinType: 'Dull, Uneven & Combination Skin',
      rating: 4.8,
      reviewCount: 2,
      reviews: [
        {
          id: 'rev-4',
          userName: 'Meera Nair',
          country: 'UAE',
          rating: 5,
          title: 'Instant morning glow',
          comment: 'Zero yellow staining and my skin tone looks visibly clearer after two weeks.',
          createdAt: '2026-11-10T11:00:00Z',
        },
        {
          id: 'rev-5',
          userName: 'Sophia Chen',
          country: 'Singapore',
          rating: 5,
          title: 'Luxury in a bar',
          comment: 'The subtle spice and honey warmth is addictive. Will reorder with Miracle Oil.',
          createdAt: '2026-11-22T14:30:00Z',
        },
      ],
      createdAt: '2026-10-02T08:00:00Z',
    },
    {
      id: 'prod-lavender-soap',
      name: 'Lavender & Botanicals',
      subtitle: 'ELIXIR ARCA™ | Lavender & Botanicals Calming Bar',
      categoryId: 'artisanal-soaps',
      categoryName: 'Artisanal Botanical Soaps',
      sku: 'EA-SOAP-003',
      priceInr: 399,
      mrpInr: 499,
      priceUsd: 12,
      mrpUsd: 16,
      weight: '115g / 4.0 oz',
      stock: 42,
      featured: true,
      bestseller: false,
      badge: 'Evening Calm',
      images: [
        '/images/soap-lavender.jpg',
        '/images/soap-sandalwood.jpg',
        '/images/banner-night-cream.jpg',
      ],
      shortDescription: 'French highland lavender, chamomile & oat milk swirled into a soothing two-tone bar.',
      description:
        'Formulated for tranquil dusk rituals, our Lavender & Botanicals bar pairs steam-distilled highland lavender oil with colloidal oat milk and soothing Roman chamomile. Calms redness and restores lipid balance while enveloping your senses.',
      ingredients: [
        'Lavandula Angustifolia (Highland Lavender) Oil & Buds',
        'Colloidal Oat Milk & Chamomile Infusion',
        'Cold-Pressed Olive, Coconut & Castor Oils',
        'Natural Alkanet & Kaolin Mineral Swirl',
        'Organic Cocoa Butter',
      ],
      howToUse:
        'Use during an evening warm shower or bath. Inhale deeply as the lavender steam releases, massage soft lather over skin, and rinse.',
      skinType: 'Sensitive, Reactive & Dry Skin',
      rating: 4.9,
      reviewCount: 2,
      reviews: [
        {
          id: 'rev-6',
          userName: 'Kavya Iyer',
          country: 'India',
          rating: 5,
          title: 'Soothing on sensitive skin',
          comment: 'No synthetic perfume headache—just true herbal lavender and creamy oat lather.',
          createdAt: '2026-11-15T19:00:00Z',
        },
        {
          id: 'rev-7',
          userName: 'Claire Dubois',
          country: 'France',
          rating: 5,
          title: 'Remarkable craftsmanship',
          comment: 'Feels like an artisanal apothecary bar from Provence blended with Indian botanicals.',
          createdAt: '2026-11-26T08:40:00Z',
        },
      ],
      createdAt: '2026-10-03T08:00:00Z',
    },
    {
      id: 'prod-rose-vetiver-soap',
      name: 'Damask Rose & Charcoal',
      subtitle: 'ELIXIR ARCA™ | Damask Rose & Charcoal Detox Bar',
      categoryId: 'artisanal-soaps',
      categoryName: 'Artisanal Botanical Soaps',
      sku: 'EA-SOAP-004',
      priceInr: 449,
      mrpInr: 549,
      priceUsd: 14,
      mrpUsd: 18,
      weight: '115g / 4.0 oz',
      stock: 28,
      featured: false,
      bestseller: false,
      badge: 'Purifying Detox',
      images: [
        '/images/soap-sandalwood.jpg',
        '/images/rose-balm.jpg',
        '/images/soap-lavender.jpg',
      ],
      shortDescription: 'Activated bamboo charcoal, Kannauj rosewater & vetiver root to draw out impurities gently.',
      description:
        'A sculptural black-and-ivory marbled soap blending ultra-fine activated bamboo charcoal with steam-distilled Kannauj damask rose hydrosol and earthy vetiver root. Deeply decongests without stripping natural moisture.',
      ingredients: [
        'Activated Bamboo Charcoal',
        'Rosa Damascena (Kannauj Rose) Hydrosol & Petals',
        'Chrysopogon Zizanioides (Vetiver) Root Oil',
        'Cold-Pressed Sweet Almond & Shea Butter',
      ],
      howToUse:
        'Lather generously and massage over T-zone and body. Rinse thoroughly with cool water.',
      skinType: 'Oily, Combination & Blemish-Prone',
      rating: 4.7,
      reviewCount: 1,
      reviews: [
        {
          id: 'rev-8',
          userName: 'Devika Kapoor',
          country: 'India',
          rating: 5,
          title: 'Clears pores without drying',
          comment: 'My go-to post-gym cleanser. Smells earthy and floral.',
          createdAt: '2026-11-20T12:15:00Z',
        },
      ],
      createdAt: '2026-10-04T08:00:00Z',
    },
    {
      id: 'prod-miracle-oil',
      name: 'Miracle Oil',
      subtitle: 'ELIXIR ARCA™ | Miracle Oil — Nourishing Facial Serum',
      categoryId: 'facial-alchemy',
      categoryName: 'Facial Alchemy',
      sku: 'EA-ALC-001',
      priceInr: 1499,
      mrpInr: 1899,
      priceUsd: 28,
      mrpUsd: 36,
      weight: '50ml / 1.7 fl oz',
      stock: 24,
      featured: true,
      bestseller: true,
      badge: 'Cult Elixir',
      images: [
        '/images/miracle-oil.jpg',
        '/images/banner-night-cream.jpg',
        '/images/rose-balm.jpg',
      ],
      shortDescription: '24-botanical cold-pressed facial oil with saffron, sea buckthorn, rosehip & bakuchiol.',
      description:
        'Our flagship Facial Alchemy serum houses 24 cold-pressed botanical oils and phyto-actives in UV-shielded amber-obsidian glass. Powered by plant-based Bakuchiol, Kashmiri saffron, wild Himalayan sea buckthorn, and cold-pressed rosehip to plump fine lines, calm inflammation, and impart a lit-from-within satin radiance.',
      ingredients: [
        'Rosa Canina (Cold-Pressed Rosehip) Seed Oil',
        'Hippophae Rhamnoides (Sea Buckthorn) Berry Oil',
        'Psoralea Corylifolia (Bakuchiol 1%)',
        'Crocus Sativus (Saffron) & Kumkumadi Botanical Complex',
        'Olive Squalane & Golden Jojoba Esters',
      ],
      howToUse:
        'Warm 3–4 drops between fingertips every evening after cleansing and misting. Press gently onto face, neck, and décolletage. Can be layered under your night cream or mixed into foundation for a dewy finish.',
      skinType: 'All Skin Types, Mature, Dry & Dehydrated',
      rating: 5.0,
      reviewCount: 3,
      reviews: [
        {
          id: 'rev-9',
          userName: 'Priya Deshmukh',
          country: 'India',
          rating: 5,
          title: 'Liquid gold in a bottle',
          comment: 'Absorbs rapidly with zero greasiness. Woke up with noticeably plumper skin in 4 days.',
          createdAt: '2026-11-11T21:10:00Z',
        },
        {
          id: 'rev-10',
          userName: 'Olivia Bennett',
          country: 'United States',
          rating: 5,
          title: 'Replaced my 4-step serum routine',
          comment: 'Shipped fast to New York! The gold dropper bottle looks stunning on my vanity.',
          createdAt: '2026-11-19T18:05:00Z',
        },
        {
          id: 'rev-11',
          userName: 'Zara Al-Mansoor',
          country: 'UAE',
          rating: 5,
          title: 'Unmatched radiance',
          comment: 'In Dubai dry AC weather this kept my skin supple all night.',
          createdAt: '2026-11-27T13:30:00Z',
        },
      ],
      createdAt: '2026-10-05T08:00:00Z',
    },
    {
      id: 'prod-rose-balm',
      name: 'Crimson Botanical Lip & Cheek Balm',
      subtitle: 'ELIXIR ARCA™ | Velvet Damask Rose Tint',
      categoryId: 'lip-cheek-rituals',
      categoryName: 'Lip & Cheek Rituals',
      sku: 'EA-LIP-001',
      priceInr: 649,
      mrpInr: 799,
      priceUsd: 16,
      mrpUsd: 20,
      weight: '15g / 0.53 oz',
      stock: 40,
      featured: true,
      bestseller: true,
      badge: 'Botanical Tint',
      images: [
        '/images/rose-balm.jpg',
        '/images/miracle-oil.jpg',
        '/images/banner-night-cream.jpg',
      ],
      shortDescription: 'Alkanet-tinted botanical lip & cheek nectar with damask rose wax and raw kokum butter.',
      description:
        'Housed in our signature obsidian tin with brushed gold lid, this multi-tasking botanical balm gets its jewel-like crimson hue solely from Ratanjot (Alkanet root) and hibiscus petals—zero synthetic dyes. Melts on contact to cushion dry lips and lend a flushed petal sheen to cheeks.',
      ingredients: [
        'Alkanna Tinctoria (Alkanet Root) Botanical Infusion',
        'Rosa Damascena Petal Wax & Hibiscus Extract',
        'Garcinia Indica (Kokum) & Mango Seed Butter',
        'Cold-Pressed Pomegranate & Sweet Almond Oil',
      ],
      howToUse:
        'Dab onto lips for an effortless stained-berry gloss, or tap lightly onto cheekbones and blend upward with fingertips.',
      skinType: 'All Skin Types, Chapped Lips',
      rating: 4.9,
      reviewCount: 2,
      reviews: [
        {
          id: 'rev-12',
          userName: 'Nandini Rao',
          country: 'India',
          rating: 5,
          title: 'Natural berry flush + deep hydration',
          comment: 'Looks gorgeous on medium to deep skin tones and heals dry lips overnight.',
          createdAt: '2026-11-16T10:00:00Z',
        },
        {
          id: 'rev-13',
          userName: 'Hannah Brooks',
          country: 'Australia',
          rating: 5,
          title: 'Clean beauty perfection',
          comment: 'Love that the pigment is completely plant-derived. Chic matte black tin.',
          createdAt: '2026-11-25T07:50:00Z',
        },
      ],
      createdAt: '2026-10-06T08:00:00Z',
    },
    {
      id: 'prod-night-cream',
      name: 'Velvet Barrier Night Cream',
      subtitle: 'ELIXIR ARCA™ | Botanical Cellular Renewal Cream',
      categoryId: 'facial-alchemy',
      categoryName: 'Facial Alchemy',
      sku: 'EA-ALC-002',
      priceInr: 1299,
      mrpInr: 1599,
      priceUsd: 25,
      mrpUsd: 32,
      weight: '50g / 1.76 oz',
      stock: 30,
      featured: true,
      bestseller: false,
      badge: 'Overnight Repair',
      images: [
        '/images/banner-night-cream.jpg',
        '/images/miracle-oil.jpg',
        '/images/rose-balm.jpg',
      ],
      shortDescription: 'Whipped botanical ceramides, ashwagandha & niacinamide cream for overnight skin recovery.',
      description:
        'A cloud-light yet deeply restorative night elixir that seals in moisture while you sleep. Enriched with adaptogenic Ashwagandha, botanical ceramides, lotus milk, and 4% soothing niacinamide to rebuild stressed skin barriers.',
      ingredients: [
        'Withania Somnifera (Ashwagandha) Root Extract',
        'Nelumbo Nucifera (Sacred Lotus) Milk',
        'Plant-Derived Ceramide NP & Hyaluronic Acid',
        'Niacinamide (Vitamin B3) & Shea Butter',
      ],
      howToUse:
        'Take a pearl-sized amount after your Miracle Oil or serum at night. Smooth gently over face and neck using upward strokes.',
      skinType: 'All Skin Types, Compromised Barrier',
      rating: 4.8,
      reviewCount: 1,
      reviews: [
        {
          id: 'rev-14',
          userName: 'Aarav Mehta',
          country: 'India',
          rating: 5,
          title: 'Silky matte finish',
          comment: 'Calmed my barrier irritation within a week without clogging pores.',
          createdAt: '2026-11-21T20:00:00Z',
        },
      ],
      createdAt: '2026-10-07T08:00:00Z',
    },
    {
      id: 'prod-obsidian-coffret',
      name: 'The Obsidian Ritual Coffret',
      subtitle: 'ELIXIR ARCA™ | Complete 4-Piece Botanical Collection',
      categoryId: 'ritual-gift-sets',
      categoryName: 'Sacred Gift Coffrets',
      sku: 'EA-GIFT-001',
      priceInr: 2499,
      mrpInr: 3199,
      priceUsd: 48,
      mrpUsd: 62,
      weight: '4 Full-Size Essentials',
      stock: 18,
      featured: true,
      bestseller: true,
      badge: 'Limited Coffret',
      images: [
        '/images/miracle-oil.jpg',
        '/images/soap-sandalwood.jpg',
        '/images/soap-saffron.jpg',
        '/images/rose-balm.jpg',
      ],
      shortDescription: 'Miracle Oil (50ml), Sandalwood Soap, Saffron Soap & Rose Lip Balm in a gold-embossed obsidian box.',
      description:
        'Experience the complete Elixir Arca ritual or gift someone timeless botanical luxury. Includes our full-size Miracle Oil Facial Serum, Sandalwood Botanical Soap, Saffron Licorice & Turmeric Soap, and Crimson Rose Lip & Cheek Balm inside a rigid black-and-gold keepsake coffret.',
      ingredients: [
        'Includes Miracle Oil (50ml)',
        'Includes Sandalwood Botanical Soap (115g)',
        'Includes Saffron, Licorice & Turmeric Soap (115g)',
        'Includes Crimson Botanical Lip & Cheek Balm (15g)',
      ],
      howToUse:
        'Cleanse with your choice of artisanal bar, press 3 drops of Miracle Oil onto damp skin, and finish with a touch of Crimson Balm.',
      skinType: 'All Skin Types — Universal Gift Edition',
      rating: 5.0,
      reviewCount: 2,
      reviews: [
        {
          id: 'rev-15',
          userName: 'Sanya Oberoi',
          country: 'India',
          rating: 5,
          title: 'Unmatched wedding gifting',
          comment: 'Ordered 4 boxes for Diwali and anniversary gifting—everyone asked where it was from!',
          createdAt: '2026-11-14T15:20:00Z',
        },
        {
          id: 'rev-16',
          userName: 'Marcus Sterling',
          country: 'Canada',
          rating: 5,
          title: 'Arrived in pristine condition',
          comment: 'Bought for my wife in Toronto. Luxury presentation and fast global DHL shipping.',
          createdAt: '2026-11-28T11:10:00Z',
        },
      ],
      createdAt: '2026-10-08T08:00:00Z',
    },
  ];

  const coupons = [
    {
      id: 'coup-welcome10',
      code: 'WELCOME10',
      description: '10% off your first Elixir Arca botanical ritual',
      discountType: 'percent',
      value: 10,
      minOrderInr: 399,
      maxDiscountInr: 1000,
      active: true,
      expiresAt: '2027-12-31',
    },
    {
      id: 'coup-arcagold15',
      code: 'ARCAGOLD15',
      description: '15% privilege off orders above ₹999',
      discountType: 'percent',
      value: 15,
      minOrderInr: 999,
      maxDiscountInr: 1500,
      active: true,
      expiresAt: '2027-12-31',
    },
    {
      id: 'coup-ritual200',
      code: 'RITUAL200',
      description: 'Flat ₹200 off luxury rituals above ₹1,200',
      discountType: 'flat',
      value: 200,
      minOrderInr: 1200,
      maxDiscountInr: 200,
      active: true,
      expiresAt: '2027-12-31',
    },
  ];

  const demoUser = {
    id: 'user-demo-1',
    phone: '+919876543210',
    countryCode: '+91',
    localNumber: '9876543210',
    name: 'Ananya Sharma',
    email: 'ananya@example.com',
    addresses: [
      {
        id: 'addr-1',
        label: 'Home',
        fullName: 'Ananya Sharma',
        phone: '+919876543210',
        line1: '42B, Pali Hill, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400050',
        country: 'India',
      },
    ],
    createdAt: '2026-10-15T10:00:00Z',
  };

  const orders = [
    {
      id: 'EA-ORD-10421',
      userId: 'user-demo-1',
      customerPhone: '+919876543210',
      customerName: 'Ananya Sharma',
      customerEmail: 'ananya@example.com',
      shippingAddress: {
        fullName: 'Ananya Sharma',
        phone: '+919876543210',
        line1: '42B, Pali Hill, Bandra West',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400050',
        country: 'India',
      },
      region: 'IN',
      currency: 'INR',
      exchangeRate: 1,
      items: [
        {
          productId: 'prod-miracle-oil',
          name: 'Miracle Oil',
          subtitle: 'ELIXIR ARCA™ | Miracle Oil — Nourishing Facial Serum',
          image: '/images/miracle-oil.jpg',
          quantity: 1,
          unitPriceInr: 1499,
          totalInr: 1499,
        },
        {
          productId: 'prod-sandalwood-soap',
          name: 'Sandalwood',
          subtitle: 'ELIXIR ARCA™ | Sandalwood Botanical Soap',
          image: '/images/soap-sandalwood.jpg',
          quantity: 1,
          unitPriceInr: 399,
          totalInr: 399,
        },
      ],
      subtotalInr: 1898,
      discountInr: 285,
      couponCode: 'ARCAGOLD15',
      shippingInr: 0,
      totalInr: 1613,
      totalDisplay: '₹1,613.00',
      paymentGateway: 'UPI (GPay / PhonePe / Paytm)',
      paymentMethodId: 'upi',
      paymentStatus: 'Paid',
      transactionId: 'UPI-EA-88492014',
      orderStatus: 'Delivered',
      trackingNumber: 'BD-IND-99284710',
      courier: 'BlueDart Express',
      statusHistory: [
        { status: 'Placed', note: 'Order confirmed via UPI', timestamp: '2026-11-18T09:15:00Z' },
        { status: 'Crafted & Packed', note: 'Wrapped in obsidian keepsake packaging', timestamp: '2026-11-18T16:40:00Z' },
        { status: 'Shipped', note: 'Dispatched via BlueDart Express', timestamp: '2026-11-19T11:10:00Z' },
        { status: 'Delivered', note: 'Delivered to Mumbai address', timestamp: '2026-11-21T14:25:00Z' },
      ],
      returnRequest: null,
      createdAt: '2026-11-18T09:15:00Z',
    },
    {
      id: 'EA-ORD-10428',
      userId: 'user-intl-2',
      customerPhone: '+447700900412',
      customerName: 'Elena Vance',
      customerEmail: 'elena.vance@example.co.uk',
      shippingAddress: {
        fullName: 'Elena Vance',
        phone: '+447700900412',
        line1: '18 Kensington Park Gardens',
        city: 'London',
        state: 'Greater London',
        postalCode: 'W11 3HD',
        country: 'United Kingdom',
      },
      region: 'INTL',
      currency: 'INR',
      exchangeRate: 1,
      items: [
        {
          productId: 'prod-obsidian-coffret',
          name: 'The Obsidian Ritual Coffret',
          subtitle: 'ELIXIR ARCA™ | Complete 4-Piece Botanical Collection',
          image: '/images/banner-night-cream.jpg',
          quantity: 1,
          unitPriceInr: 2499,
          totalInr: 2499,
        },
      ],
      subtotalInr: 2499,
      discountInr: 250,
      couponCode: 'WELCOME10',
      shippingInr: 1200,
      totalInr: 3449,
      totalDisplay: '₹3,449.00',
      paymentGateway: 'Stripe Global Cards',
      paymentMethodId: 'stripe',
      paymentStatus: 'Paid',
      transactionId: 'pi_3QEA992841LxGlobal',
      orderStatus: 'Shipped',
      trackingNumber: 'DHL-INTL-55719283',
      courier: 'DHL Express Worldwide',
      statusHistory: [
        { status: 'Placed', note: 'International card payment verified via Stripe', timestamp: '2026-11-26T14:00:00Z' },
        { status: 'Crafted & Packed', note: 'Customs & botanical export seal cleared', timestamp: '2026-11-27T10:30:00Z' },
        { status: 'Shipped', note: 'In transit via DHL Express Worldwide', timestamp: '2026-11-28T08:15:00Z' },
      ],
      returnRequest: null,
      createdAt: '2026-11-26T14:00:00Z',
    },
    {
      id: 'EA-ORD-10415',
      userId: 'user-intl-3',
      customerPhone: '+14155550199',
      customerName: 'Olivia Bennett',
      customerEmail: 'olivia.b@example.com',
      shippingAddress: {
        fullName: 'Olivia Bennett',
        phone: '+14155550199',
        line1: '245 Mercer Street, Apt 4C',
        city: 'New York',
        state: 'NY',
        postalCode: '10012',
        country: 'United States',
      },
      region: 'INTL',
      currency: 'INR',
      exchangeRate: 1,
      items: [
        {
          productId: 'prod-rose-balm',
          name: 'Crimson Botanical Lip & Cheek Balm',
          subtitle: 'ELIXIR ARCA™ | Velvet Damask Rose Tint',
          image: '/images/rose-balm.jpg',
          quantity: 2,
          unitPriceInr: 649,
          totalInr: 1298,
        },
      ],
      subtotalInr: 1298,
      discountInr: 0,
      couponCode: null,
      shippingInr: 1400,
      totalInr: 2698,
      totalDisplay: '₹2,698.00',
      paymentGateway: 'PayPal Express',
      paymentMethodId: 'paypal',
      paymentStatus: 'Paid',
      transactionId: 'PAYID-EA-7721903',
      orderStatus: 'Delivered',
      trackingNumber: 'FDX-US-8827103',
      courier: 'FedEx International Priority',
      statusHistory: [
        { status: 'Placed', note: 'Paid via PayPal Express', timestamp: '2026-11-10T17:00:00Z' },
        { status: 'Crafted & Packed', note: 'Packed in insulated apothecary mailer', timestamp: '2026-11-11T09:00:00Z' },
        { status: 'Shipped', note: 'Dispatched via FedEx International', timestamp: '2026-11-12T07:30:00Z' },
        { status: 'Delivered', note: 'Delivered in New York', timestamp: '2026-11-15T15:45:00Z' },
      ],
      returnRequest: {
        id: 'RET-9012',
        reason: 'Damaged outer tin during transit',
        resolutionType: 'Replacement',
        notes: 'One tin lid arrived slightly dented; requesting replacement unit.',
        status: 'Approved',
        adminNote: 'Replacement dispatched via FedEx Express.',
        requestedAt: '2026-11-17T12:10:00Z',
        updatedAt: '2026-11-18T09:00:00Z',
      },
      createdAt: '2026-11-10T17:00:00Z',
    },
  ];

  const contacts = [
    {
      id: 'msg-1',
      name: 'Zara Al-Mansoor',
      email: 'zara@example.ae',
      phone: '+971504428190',
      subject: 'Boutique Wholesale Inquiry — Dubai',
      message: 'We curate niche clean botanical lines in Dubai and would love wholesale terms for Elixir Arca.',
      status: 'Open',
      createdAt: '2026-11-29T10:30:00Z',
    },
  ];

  return {
    admin: {
      email: adminEmail,
      userId: adminUserId,
      passwordHash: hashPassword(adminPassword),
      name: 'Elixir Arca Founder & Admin',
    },
    currencies: [
      { code: 'INR', symbol: '₹', name: 'Indian Rupee', rate: 1, region: 'India & Worldwide' },
    ],
    categories,
    products,
    coupons,
    users: [demoUser],
    otps: {},
    orders,
    contacts,
  };
}

export function readDB() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

export function writeDB(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function updateDB(mutator) {
  const db = readDB();
  const result = mutator(db);
  writeDB(db);
  return result;
}

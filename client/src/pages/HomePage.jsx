import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Leaf,
  Globe,
  Droplets,
  ShieldCheck,
  Star,
  Copy,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import SeoHead from '../components/SeoHead';

export default function HomePage() {
  const { categories, products, activeCoupons, notify, loading } = useStore();

  const soaps = products.filter((p) => p.categoryId === 'artisanal-soaps');
  const alchemy = products.filter(
    (p) => p.categoryId === 'facial-alchemy' || p.categoryId === 'lip-cheek-rituals'
  );
  const featured = products.filter((p) => p.featured).slice(0, 4);

  const copyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    notify(`Coupon code ${code} copied to clipboard!`);
  };

  return (
    <div className="bg-obsidian-marble">
      <SeoHead
        title="Elixir Arca™ — Botanical Rituals | Handcrafted Soaps & Facial Alchemy"
        description="Shop Elixir Arca™ cold-processed artisanal botanical soaps (Sandalwood, Saffron & Turmeric, Lavender), 24-herb Miracle Oil serum, and natural lip balms. Free India shipping ₹999+ & worldwide DHL Express."
        image="/images/miracle-oil.jpg"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Store',
          name: 'Elixir Arca™ Botanical Rituals',
          description: 'Small-batch cold-processed botanical soaps, facial alchemy serums, and natural balms.',
          url: window.location.origin,
          priceRange: '₹399 - ₹2,499',
          image: `${window.location.origin}/images/miracle-oil.jpg`,
        }}
      />
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#d4af37]/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.14),transparent_55%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#161512] border border-[#d4af37]/35 text-xs tracking-[0.18em] uppercase text-[#e5c98b]">
                <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                <span>The Elixir Arca™ Apothecary</span>
              </div>

              <h1 className="font-serif-luxury text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] text-[#f5f0e6]">
                Elevate your daily rituals with{' '}
                <span className="gold-gradient-text italic">Nature&apos;s Finest</span>
              </h1>

              <p className="text-sm sm:text-base text-[#b8b2a8] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Handcrafted cold-processed botanical soaps, 24-herb facial oils, and velvet rose
                elixirs formulated in small batches. Pure Indian &amp; global botanicals delivered to
                your sanctuary across India and worldwide.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
                <Link
                  to="/shop"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full gold-btn text-sm inline-flex items-center justify-center gap-2"
                >
                  <span>Shop All Rituals</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/shop?category=facial-alchemy"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-[#d4af37]/40 text-[#e5c98b] hover:bg-[#d4af37]/10 text-sm font-medium transition inline-flex items-center justify-center gap-2"
                >
                  <span>Explore Facial Alchemy</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10 max-w-lg mx-auto lg:mx-0 text-left">
                <div>
                  <p className="text-lg font-serif-luxury font-semibold text-[#e5c98b]">100%</p>
                  <p className="text-[11px] text-[#a8a29e]">Cold-Pressed Botanicals</p>
                </div>
                <div>
                  <p className="text-lg font-serif-luxury font-semibold text-[#e5c98b]">40+ Nations</p>
                  <p className="text-[11px] text-[#a8a29e]">India &amp; Global Shipping</p>
                </div>
                <div>
                  <p className="text-lg font-serif-luxury font-semibold text-[#e5c98b]">4.9 ★</p>
                  <p className="text-[11px] text-[#a8a29e]">Verified Patron Rating</p>
                </div>
              </div>
            </div>

            {/* Hero Visual Mosaic matching user's dark marble aesthetic */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3 sm:gap-4">
                <div className="col-span-7 relative rounded-2xl overflow-hidden gold-border-glow aspect-[4/5] bg-[#101014]">
                  <img
                    src="/images/miracle-oil.jpg"
                    alt="Elixir Arca Miracle Oil"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#e5c98b]">
                      Cult Bestseller
                    </span>
                    <h3 className="font-serif-luxury text-2xl text-white">Miracle Oil Serum</h3>
                    <Link
                      to="/product/prod-miracle-oil"
                      className="text-xs text-[#d4af37] hover:underline inline-flex items-center gap-1 mt-1"
                    >
                      Discover 24 Botanicals <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>

                <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                  <Link
                    to="/product/prod-sandalwood-soap"
                    className="relative rounded-2xl overflow-hidden gold-border-subtle aspect-square bg-[#101014] group"
                  >
                    <img
                      src="/images/soap-sandalwood.jpg"
                      alt="Elixir Arca Sandalwood Soap"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 text-xs font-serif-luxury text-[#f5f0e6]">
                      Sandalwood Soap
                    </span>
                  </Link>

                  <Link
                    to="/product/prod-rose-balm"
                    className="relative rounded-2xl overflow-hidden gold-border-subtle aspect-square bg-[#101014] group"
                  >
                    <img
                      src="/images/rose-balm.jpg"
                      alt="Elixir Arca Botanical Lip & Cheek Balm"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <span className="absolute bottom-2.5 left-3 text-xs font-serif-luxury text-[#f5f0e6]">
                      Crimson Rose Balm
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PILLARS STRIP */}
      <section className="border-b border-white/10 bg-[#0d0d10]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { icon: Leaf, title: 'Pure Raw Botanicals', desc: 'Saffron, Sandalwood, Rose & Bakuchiol' },
            { icon: Droplets, title: '42-Day Cold Cured', desc: 'Retains natural plant glycerin & nutrients' },
            { icon: Globe, title: 'India & Worldwide', desc: 'UPI, Razorpay, Stripe, PayPal & COD' },
            { icon: ShieldCheck, title: '14-Day Easy Returns', desc: 'Hassle-free returns & order tracking' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#191712] border border-[#d4af37]/30 flex items-center justify-center shrink-0">
                <item.icon className="w-4 h-4 text-[#d4af37]" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-semibold text-[#f5f0e6]">{item.title}</h4>
                <p className="text-[11px] text-[#a8a29e] mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-18">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">Curated Apothecary</span>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#f5f0e6] mt-1">
              Shop by Ritual Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-sm text-[#e5c98b] hover:text-[#d4af37] inline-flex items-center gap-1.5"
          >
            View Full Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.id}`}
                className="group relative rounded-2xl overflow-hidden bg-[#121216] border border-[#d4af37]/20 hover:border-[#d4af37]/60 transition-all duration-300"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/45 to-transparent" />
                </div>
                <div className="p-5 relative -mt-12">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#09090b]/90 border border-[#d4af37]/30 text-[10px] uppercase tracking-wider text-[#e5c98b] mb-2">
                    {count} {count === 1 ? 'Product' : 'Products'}
                  </span>
                  <h3 className="font-serif-luxury text-2xl font-semibold text-[#f5f0e6] group-hover:text-[#e5c98b] transition">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#a8a29e] mt-1.5 line-clamp-2">{cat.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ARTISANAL BOTANICAL SOAPS (Matches screenshot category) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between gap-4 mb-7">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">Cold-Processed Bars</span>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#f5f0e6] mt-1">
              Artisanal Botanical Soaps
            </h2>
          </div>
          <Link
            to="/shop?category=artisanal-soaps"
            className="px-4 py-1.5 rounded-full bg-[#18181e] border border-[#d4af37]/30 text-xs text-[#e5c98b] hover:bg-[#d4af37]/15 transition"
          >
            See all
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-[#141418] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {soaps.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* FACIAL ALCHEMY & LIP RITUALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between gap-4 mb-7">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">Concentrated Elixirs</span>
            <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#f5f0e6] mt-1">
              Facial Alchemy &amp; Lip Rituals
            </h2>
          </div>
          <Link
            to="/shop?category=facial-alchemy"
            className="px-4 py-1.5 rounded-full bg-[#18181e] border border-[#d4af37]/30 text-xs text-[#e5c98b] hover:bg-[#d4af37]/15 transition"
          >
            See all
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {(alchemy.length ? alchemy : featured).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* COUPONS & PRIVILEGE BANNER */}
      {activeCoupons.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="rounded-3xl bg-gradient-to-br from-[#18140c] via-[#121216] to-[#0e0e12] border border-[#d4af37]/35 p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-2 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#d4af37]">
                <Sparkles className="w-4 h-4" />
                <span>Atelier Privileges</span>
              </div>
              <h3 className="font-serif-luxury text-3xl sm:text-4xl text-[#f5f0e6]">
                Enjoy Exclusive Ritual Savings at Checkout
              </h3>
              <p className="text-sm text-[#a8a29e]">
                Apply any active coupon code during checkout — all orders are billed transparently in Indian Rupees (₹ INR).
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto">
              {activeCoupons.slice(0, 3).map((coupon) => (
                <button
                  key={coupon.code}
                  onClick={() => copyCoupon(coupon.code)}
                  className="text-left p-4 rounded-2xl bg-[#0b0b0e]/90 border border-[#d4af37]/30 hover:border-[#d4af37] transition group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-[#e5c98b]">{coupon.code}</span>
                    <Copy className="w-3.5 h-3.5 text-[#a8a29e] group-hover:text-[#d4af37]" />
                  </div>
                  <p className="text-[11px] text-[#a8a29e] mt-1.5">{coupon.description}</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* BRAND STORY & TESTIMONIALS */}
      <section className="border-t border-[#d4af37]/15 bg-[#0c0c0f] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden gold-border-glow">
                <img
                  src="/images/banner-night-cream.jpg"
                  alt="Elixir Arca Botanical Night Cream Craft"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-5">
              <span className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">
                Our Philosophy
              </span>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl text-[#f5f0e6]">
                Rooted in Sacred Indian Botanicals, Crafted for Modern Skin
              </h2>
              <p className="text-sm sm:text-base text-[#b8b2a8] leading-relaxed">
                Every Elixir Arca formulation begins with whole, cold-pressed oils, wild-harvested
                Kashmiri saffron, Mysore sandalwood, Kannauj damask rose, and plant-derived actives.
                Never rushed, never diluted with silicones or synthetic dyes—each small batch is
                aged and bottled in UV-protective obsidian packaging.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    quote:
                      'Miracle Oil transformed my skin texture in a week. The gold dropper and dark glass feel truly couture.',
                    author: 'Priya D. • Mumbai, India',
                  },
                  {
                    quote:
                      'Fast DHL delivery to London! The Sandalwood and Saffron soaps smell divine and never dry my skin.',
                    author: 'Elena V. • London, UK',
                  },
                ].map((t) => (
                  <div
                    key={t.author}
                    className="p-4 rounded-xl bg-[#131318] border border-white/10 space-y-2"
                  >
                    <div className="flex gap-0.5 text-[#d4af37]">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-3.5 h-3.5 fill-[#d4af37]" />
                      ))}
                    </div>
                    <p className="text-xs text-[#e7e2d8] italic">&ldquo;{t.quote}&rdquo;</p>
                    <p className="text-[11px] text-[#a8a29e]">{t.author}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { Globe, ShieldCheck, Sparkles, Mail, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Footer() {
  const { categories } = useStore();

  return (
    <footer className="bg-[#070709] border-t border-[#d4af37]/20 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div>
              <h3 className="font-serif-luxury text-2xl font-semibold gold-gradient-text tracking-wider">
                ELIXIR ARCA™
              </h3>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#a8a29e]">
                BOTANICAL RITUALS
              </p>
            </div>
            <p className="text-sm text-[#a8a29e] leading-relaxed">
              Elevate your daily rituals with Nature&apos;s Finest. Small-batch cold-processed botanical soaps,
              facial elixirs, and restorative apothecary balms shipped across India and worldwide.
            </p>
            <div className="flex items-center gap-2 text-xs text-[#e5c98b]">
              <Globe className="w-4 h-4" />
              <span>Ships to India, USA, UK, EU, UAE &amp; 40+ Countries</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-serif-luxury text-lg text-[#f5f0e6] mb-4 tracking-wide">
              Ritual Collections
            </h4>
            <ul className="space-y-2.5 text-sm text-[#a8a29e]">
              <li>
                <Link to="/shop" className="hover:text-[#d4af37] transition">
                  All Botanical Products
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/shop?category=${cat.id}`} className="hover:text-[#d4af37] transition">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="font-serif-luxury text-lg text-[#f5f0e6] mb-4 tracking-wide">
              Concierge &amp; Care
            </h4>
            <ul className="space-y-2.5 text-sm text-[#a8a29e]">
              <li>
                <Link to="/orders" className="hover:text-[#d4af37] transition">
                  Track Orders &amp; Returns
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-[#d4af37] transition">
                  Checkout &amp; Coupons
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#d4af37] transition">
                  Contact Botanical Concierge
                </Link>
              </li>
              <li>
                <Link to="/return-policy" className="hover:text-[#d4af37] transition">
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#d4af37] transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" className="hover:text-[#d4af37] transition">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#d4af37] transition inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" /> Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Global Payments & Contact */}
          <div className="space-y-4">
            <h4 className="font-serif-luxury text-lg text-[#f5f0e6] tracking-wide">
              Global Payments Accepted
            </h4>
            <div className="flex flex-wrap gap-2 text-[11px]">
              {['UPI / GPay / PhonePe', 'Razorpay India', 'Stripe Global', 'PayPal', 'Visa / Amex', 'COD (India)'].map(
                (gw) => (
                  <span
                    key={gw}
                    className="px-2.5 py-1 rounded-md bg-[#141418] border border-[#d4af37]/20 text-[#e5c98b]"
                  >
                    {gw}
                  </span>
                )
              )}
            </div>
            <div className="pt-2 space-y-1.5 text-xs text-[#a8a29e]">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#d4af37]" /> concierge@elixirarca.com
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#d4af37]" /> +91 98765 43210 (Global WhatsApp &amp; Support)
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#a8a29e]">
          <p>© {new Date().getFullYear()} Elixir Arca™ Botanicals. All rights reserved.</p>
          <p className="flex items-center gap-1.5 text-[#e5c98b]/80">
            <Sparkles className="w-3.5 h-3.5" /> Cold-Processed • Cruelty-Free • Small-Batch Craft
          </p>
        </div>
      </div>
    </footer>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, ShieldCheck, AlertTriangle, ArrowRight } from 'lucide-react';
import SeoHead from '../components/SeoHead';

const POLICIES = {
  return: {
    icon: RotateCcw,
    eyebrow: 'Patron Assurance',
    title: 'Return & Refund Policy',
    seoTitle: 'Return & Refund Policy | Elixir Arca™ Botanical Rituals',
    seoDesc:
      'Read Elixir Arca™ 14-day return, replacement, and refund policy for domestic India and international orders.',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. 14-Day Return & Replacement Window',
        body: 'At Elixir Arca™, every small-batch soap, serum, and balm is inspected and sealed before dispatch. If your order arrives damaged, leaking, incomplete, or incorrect, you may request a replacement or full refund within 14 days of delivery.',
      },
      {
        heading: '2. Eligible Conditions',
        body: '• Transit Damage or Leakage: Bottles, tins, or boxes damaged during courier transit.\n• Wrong Item Delivered: Item received differs from your order summary.\n• Unopened & Unused Essentials: Products returned in original sealed condition with outer obsidian packaging intact.\n• Skin Sensitivity: Should an unexpected reaction occur, please reach out to our concierge within 14 days so we can assist with a resolution.',
      },
      {
        heading: '3. How to Request a Return',
        body: 'Sign in using your registered User ID & password, open the Orders & Returns page, select your order, and click "Request Return / Replacement". Choose Refund or Replacement, select your reason, and submit. Our team reviews requests within 24–48 business hours.',
      },
      {
        heading: '4. Refund Processing & Timelines',
        body: 'Once your return or replacement is approved and pickup/inspection is completed, INR refunds are credited back to your original payment method (UPI, Razorpay Card, Stripe Card, or PayPal) within 5–7 business days. For Cash on Delivery (India) orders, refunds are processed via UPI or bank transfer.',
      },
      {
        heading: '5. International Orders',
        body: 'For orders shipped outside India, damaged or incorrect items are eligible for complimentary replacement dispatch or INR refund upon photographic verification through our Botanical Concierge.',
      },
    ],
  },
  privacy: {
    icon: ShieldCheck,
    eyebrow: 'Data Stewardship',
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy | Elixir Arca™ Botanical Rituals',
    seoDesc:
      'Learn how Elixir Arca™ protects your contact number, shipping address, OTP sessions, and payment information.',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you create an account, sign in with your User ID, or place an order on Elixir Arca™, we collect only the details needed to fulfill your ritual: your User ID, full name, delivery contact number, email address (optional for receipts), shipping address, order history, and product reviews you choose to publish.',
      },
      {
        heading: '2. Payment & Financial Security',
        body: 'All online payments (UPI, Razorpay Cards/NetBanking, Stripe Global Cards, and PayPal) are processed over 256-bit TLS encryption. Elixir Arca™ never stores your full credit/debit card numbers, CVV, or UPI PIN on our servers.',
      },
      {
        heading: '3. How We Use Your Data',
        body: 'Your information is used solely to authenticate your account, process and ship orders in India and worldwide, manage return or refund requests, send order status updates, and respond to inquiries submitted on our Contact page.',
      },
      {
        heading: '4. Database Protection & Retention',
        body: 'Customer records, orders, and catalog data are stored securely in encrypted Supabase Postgres infrastructure protected by Row Level Security (RLS) and server-side authentication tokens. We never sell or rent patron data to third-party advertisers.',
      },
      {
        heading: '5. Your Rights & Contact',
        body: 'You may request access, correction, or deletion of your account and address data at any time by emailing concierge@elixirarca.com or writing via our Contact page.',
      },
    ],
  },
  disclaimer: {
    icon: AlertTriangle,
    eyebrow: 'Formulation & Legal Notice',
    title: 'Disclaimer',
    seoTitle: 'Disclaimer | Elixir Arca™ Botanical Rituals',
    seoDesc:
      'Important botanical skincare usage, patch test, natural batch variation, and international shipping disclaimers for Elixir Arca™.',
    updated: 'December 2026',
    sections: [
      {
        heading: '1. External Cosmetic Use Only',
        body: 'All Elixir Arca™ artisanal soaps, Miracle Oil facial serums, barrier creams, and botanical lip & cheek balms are formulated strictly for external cosmetic use. Statements regarding botanical ingredients are rooted in traditional apothecary practice and have not been evaluated as medical drugs.',
      },
      {
        heading: '2. Not Medical Advice',
        body: 'Our products are not intended to diagnose, treat, cure, or prevent any medical skin disease or dermatological condition. Please consult a qualified dermatologist or healthcare professional if you have active skin disorders, severe allergies, or are pregnant/nursing.',
      },
      {
        heading: '3. Patch Test Recommendation',
        body: 'Even pure, natural botanical extracts (such as saffron, sandalwood, essential oils, or wild turmeric) can cause individual sensitivities. Always review the full ingredient list on the product detail page and perform a 24-hour patch test on your inner forearm before first full application.',
      },
      {
        heading: '4. Natural Small-Batch Variations',
        body: 'Because our cold-processed soaps and botanical infusions contain zero synthetic dyes or artificial stabilizers, slight variations in color swirl, botanical texture, or aroma intensity may occur from batch to batch. This is a hallmark of genuine natural craftsmanship.',
      },
      {
        heading: '5. Pricing & International Customs',
        body: 'All prices and transactions on Elixir Arca™ are billed in Indian Rupees (INR ₹). For international deliveries outside India, local import duties, VAT, or customs fees (if levied by the destination country) remain the responsibility of the recipient.',
      },
    ],
  },
};

export default function PolicyPage({ type = 'return' }) {
  const policy = POLICIES[type] || POLICIES.return;
  const Icon = policy.icon;

  return (
    <div className="bg-obsidian-marble min-h-screen py-12 sm:py-16">
      <SeoHead title={policy.seoTitle} description={policy.seoDesc} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#161512] border border-[#d4af37]/30 text-xs uppercase tracking-[0.2em] text-[#e5c98b]">
            <Icon className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>{policy.eyebrow}</span>
          </div>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#f5f0e6]">
            {policy.title}
          </h1>
          <p className="text-xs text-[#a8a29e]">
            Elixir Arca™ Botanical Rituals • Last Updated: {policy.updated}
          </p>
        </div>

        {/* Policy Tabs */}
        <div className="flex flex-wrap justify-center gap-2">
          <Link
            to="/return-policy"
            className={`px-4 py-2 rounded-full text-xs font-medium transition ${
              type === 'return'
                ? 'gold-btn'
                : 'bg-[#141418] border border-white/10 text-[#d5cfc5] hover:border-[#d4af37]/50'
            }`}
          >
            Return &amp; Refund Policy
          </Link>
          <Link
            to="/privacy-policy"
            className={`px-4 py-2 rounded-full text-xs font-medium transition ${
              type === 'privacy'
                ? 'gold-btn'
                : 'bg-[#141418] border border-white/10 text-[#d5cfc5] hover:border-[#d4af37]/50'
            }`}
          >
            Privacy Policy
          </Link>
          <Link
            to="/disclaimer"
            className={`px-4 py-2 rounded-full text-xs font-medium transition ${
              type === 'disclaimer'
                ? 'gold-btn'
                : 'bg-[#141418] border border-white/10 text-[#d5cfc5] hover:border-[#d4af37]/50'
            }`}
          >
            Disclaimer
          </Link>
        </div>

        <div className="p-6 sm:p-10 rounded-2xl bg-[#121216] border border-[#d4af37]/25 space-y-6">
          {policy.sections.map((sec) => (
            <section key={sec.heading} className="space-y-2 pb-5 border-b border-white/10 last:border-0 last:pb-0">
              <h2 className="font-serif-luxury text-2xl text-[#e5c98b]">{sec.heading}</h2>
              <p className="text-sm text-[#d5cfc5] leading-relaxed whitespace-pre-line">
                {sec.body}
              </p>
            </section>
          ))}
        </div>

        <div className="p-6 rounded-2xl bg-[#15130e] border border-[#d4af37]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">Need Concierge Assistance?</h3>
            <p className="text-xs text-[#a8a29e]">
              Track an active parcel, initiate a return, or write directly to our Mumbai atelier.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/orders"
              className="px-5 py-2.5 rounded-full border border-[#d4af37]/40 text-xs text-[#e5c98b] hover:bg-[#d4af37]/10"
            >
              Orders &amp; Returns
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-full gold-btn text-xs inline-flex items-center gap-1.5"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

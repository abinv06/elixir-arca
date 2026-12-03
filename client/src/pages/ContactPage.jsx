import React, { useState } from 'react';
import { Mail, Phone, MapPin, Globe, Send, CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import SeoHead from '../components/SeoHead';

export default function ContactPage() {
  const { notify } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Order & Product Consultation',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.submitContact(form);
      setSubmitted(true);
      setForm({
        name: '',
        email: '',
        phone: '',
        subject: 'Order & Product Consultation',
        message: '',
      });
      notify('Your inquiry has been sent to our Elixir Arca Concierge!');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-obsidian-marble min-h-screen py-12 sm:py-16">
      <SeoHead
        title="Contact Botanical Concierge | Elixir Arca™"
        description="Contact Elixir Arca™ for skincare consultations, international shipping support, wedding gifting, and wholesale inquiries."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#d4af37]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Botanical Concierge</span>
          </div>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#f5f0e6] mt-2">
            Connect With Elixir Arca
          </h1>
          <p className="text-sm text-[#a8a29e] mt-2">
            Skincare ritual consultations, international shipping assistance, bespoke wedding gifting,
            or boutique wholesale inquiries.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Info Cards */}
          <div className="lg:col-span-5 space-y-4">
            {[
              {
                icon: MapPin,
                title: 'Elixir Arca Atelier & Apothecary',
                line1: '14th Road, Khar West, Mumbai 400052, India',
                line2: 'Small-batch formulation lab & global dispatch hub',
              },
              {
                icon: Phone,
                title: 'Concierge & WhatsApp Care',
                line1: '+91 98765 43210',
                line2: 'Mon–Sat • 10:00 AM – 7:30 PM IST',
              },
              {
                icon: Mail,
                title: 'Email & Wholesale',
                line1: 'concierge@elixirarca.com',
                line2: 'Global retail & luxury gifting partnerships',
              },
              {
                icon: Globe,
                title: 'Worldwide Shipping & Returns',
                line1: 'India (BlueDart) • Global (DHL Express & FedEx)',
                line2: '14-day easy returns & replacements',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="p-5 rounded-2xl bg-[#121216] border border-[#d4af37]/20 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-[#1a1710] border border-[#d4af37]/30 flex items-center justify-center shrink-0">
                  <card.icon className="w-5 h-5 text-[#d4af37]" />
                </div>
                <div>
                  <h3 className="font-serif-luxury text-xl text-[#f5f0e6]">{card.title}</h3>
                  <p className="text-sm text-[#e5c98b] mt-0.5">{card.line1}</p>
                  <p className="text-xs text-[#a8a29e] mt-0.5">{card.line2}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-2xl bg-[#121216] border border-[#d4af37]/25">
              {submitted ? (
                <div className="py-12 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h3 className="font-serif-luxury text-3xl text-[#f5f0e6]">Message Received</h3>
                  <p className="text-sm text-[#a8a29e] max-w-md mx-auto">
                    Thank you for writing to Elixir Arca™. Our botanical specialist will respond to
                    your inquiry within 24 hours.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-4 px-6 py-2.5 rounded-full gold-btn text-xs"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="font-serif-luxury text-3xl text-[#f5f0e6]">Send Us a Note</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#a8a29e] mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your name"
                        className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#a8a29e] mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#a8a29e] mb-1">Phone / WhatsApp</label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+91 / +1 / +44..."
                        className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#a8a29e] mb-1">Inquiry Topic</label>
                      <select
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                      >
                        <option>Order &amp; Product Consultation</option>
                        <option>International Shipping Inquiry</option>
                        <option>Returns &amp; Refunds Help</option>
                        <option>Luxury Wedding / Corporate Gifting</option>
                        <option>Wholesale &amp; Stockist Partnership</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#a8a29e] mb-1">Message *</label>
                    <textarea
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us about your skin goals, order ID, or bespoke request..."
                      className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl gold-btn text-sm flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

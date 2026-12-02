import React, { useState } from 'react';
import {
  X,
  Lock,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Globe,
  Banknote,
  QrCode,
  Copy,
} from 'lucide-react';

export default function PaymentModal({
  open,
  onClose,
  gateway,
  totalDisplay,
  upiString,
  onConfirmPayment,
  processing,
}) {
  const [upiId, setUpiId] = useState('patron@okicici');
  const [upiTab, setUpiTab] = useState('qr');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvc, setCardCvc] = useState('842');
  const [paypalEmail, setPaypalEmail] = useState('patron@example.com');
  const [copiedUpi, setCopiedUpi] = useState(false);

  if (!open || !gateway) return null;

  const handleConfirm = (e) => {
    e.preventDefault();
    let hint = gateway.name;
    if (gateway.id === 'upi') hint = upiTab === 'qr' ? 'UPI QR Scan (elixirarca@icici)' : `UPI ID: ${upiId}`;
    if (gateway.id === 'stripe' || gateway.id === 'razorpay') {
      const digits = cardNumber.replace(/\s+/g, '');
      hint = `Card ending ${digits.slice(-4)}`;
    }
    if (gateway.id === 'paypal') hint = `PayPal: ${paypalEmail}`;
    if (gateway.id === 'cod') hint = 'Doorstep Cash / UPI';
    onConfirmPayment({ hint });
  };

  const copyMerchantUpi = () => {
    navigator.clipboard?.writeText('elixirarca@icici');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#111115] border border-[#d4af37]/40 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#171510] border-b border-[#d4af37]/25 flex items-center justify-between">
          <div>
            <h3 className="font-serif-luxury text-xl text-[#f5f0e6]">{gateway.name}</h3>
            <p className="text-[11px] text-[#e5c98b]">{gateway.provider} • INR (₹)</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#a8a29e] hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 space-y-5">
          <div className="p-4 rounded-xl bg-[#0c0c0f] border border-white/10 flex items-center justify-between">
            <div>
              <span className="text-xs text-[#a8a29e] block">Amount Payable</span>
              <span className="text-[10px] text-[#d4af37] uppercase tracking-wider">
                Sandbox Preview (Add API keys in .env for Live)
              </span>
            </div>
            <span className="text-2xl font-semibold text-[#e5c98b]">{totalDisplay}</span>
          </div>

          {gateway.id === 'upi' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#18181e] border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => setUpiTab('qr')}
                  className={`py-2 rounded-lg font-medium flex items-center justify-center gap-1.5 transition ${
                    upiTab === 'qr' ? 'gold-btn' : 'text-[#a8a29e] hover:text-white'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" /> Scan UPI QR
                </button>
                <button
                  type="button"
                  onClick={() => setUpiTab('vpa')}
                  className={`py-2 rounded-lg font-medium flex items-center justify-center gap-1.5 transition ${
                    upiTab === 'vpa' ? 'gold-btn' : 'text-[#a8a29e] hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" /> Enter UPI ID
                </button>
              </div>

              {upiTab === 'qr' ? (
                <div className="p-4 rounded-xl bg-[#16161c] border border-[#d4af37]/25 text-center space-y-3">
                  <div className="w-36 h-36 mx-auto rounded-xl bg-white p-2.5 flex items-center justify-center">
                    <svg viewBox="0 0 100 100" className="w-full h-full text-[#09090b]">
                      <rect x="4" y="4" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="12" y="12" width="10" height="10" fill="currentColor" />
                      <rect x="70" y="4" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="78" y="12" width="10" height="10" fill="currentColor" />
                      <rect x="4" y="70" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="12" y="78" width="10" height="10" fill="currentColor" />
                      <path
                        d="M38 8h8v8h-8zM54 8h8v14h-8zM38 24h10v10H38zM10 40h14v8H10zM32 40h18v10H32zM58 38h10v16H58zM76 40h18v8H76zM42 58h14v12H42zM64 62h12v10H64zM82 58h12v14H82zM40 78h14v16H40zM62 80h10v14H62zM78 78h16v16H78z"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs">
                    <span className="font-mono text-[#e5c98b]">elixirarca@icici</span>
                    <button
                      type="button"
                      onClick={copyMerchantUpi}
                      className="text-[11px] text-[#a8a29e] hover:text-white inline-flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" /> {copiedUpi ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  {upiString && (
                    <a
                      href={upiString}
                      className="inline-block text-[11px] text-[#d4af37] underline"
                    >
                      Open in GPay / PhonePe / Paytm App →
                    </a>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-4 gap-2 text-[11px]">
                    {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                      <button
                        key={app}
                        type="button"
                        onClick={() => setUpiId(`patron@${app.toLowerCase()}`)}
                        className="py-2 rounded-lg bg-[#191920] border border-[#d4af37]/25 text-[#f5f0e6] hover:border-[#d4af37]"
                      >
                        {app}
                      </button>
                    ))}
                  </div>
                  <div>
                    <label className="block text-xs text-[#a8a29e] mb-1">Enter Your UPI ID / VPA</label>
                    <input
                      type="text"
                      required
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {(gateway.id === 'stripe' || gateway.id === 'razorpay') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#e5c98b]">
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  {gateway.id === 'stripe'
                    ? 'Global Visa / Mastercard / Amex'
                    : 'Indian & International Cards'}
                </span>
                <span className="text-[10px] text-[#a8a29e]">Visa • MC • RuPay • Amex</span>
              </div>
              <div>
                <label className="block text-xs text-[#a8a29e] mb-1">Name on Card</label>
                <input
                  type="text"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#a8a29e] mb-1">Card Number</label>
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm font-mono text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#a8a29e] mb-1">Expiry (MM/YY)</label>
                  <input
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#a8a29e] mb-1">CVC / CVV</label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>
            </div>
          )}

          {gateway.id === 'paypal' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#e5c98b]">
                <Globe className="w-4 h-4" />
                <span>Authorize PayPal Express Global Checkout</span>
              </div>
              <div>
                <label className="block text-xs text-[#a8a29e] mb-1">PayPal Account Email</label>
                <input
                  type="email"
                  required
                  value={paypalEmail}
                  onChange={(e) => setPaypalEmail(e.target.value)}
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>
          )}

          {gateway.id === 'cod' && (
            <div className="p-4 rounded-xl bg-[#18181e] border border-[#d4af37]/25 flex items-start gap-3 text-xs text-[#d5cfc5]">
              <Banknote className="w-5 h-5 text-[#d4af37] shrink-0" />
              <p>
                Pay via Cash or UPI QR directly to our delivery concierge upon arrival anywhere in
                India.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={processing}
            className="w-full py-3.5 rounded-xl gold-btn text-sm flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {processing
                ? 'Authorizing Payment...'
                : gateway.id === 'cod'
                ? 'Confirm Cash on Delivery Order'
                : `Authorize & Pay ${totalDisplay}`}
            </span>
          </button>

          <p className="text-[11px] text-center text-[#a8a29e] flex items-center justify-center gap-1.5">
            <Lock className="w-3 h-3 text-[#d4af37]" /> 256-Bit Encrypted Checkout • INR (₹)
          </p>
        </form>
      </div>
    </div>
  );
}

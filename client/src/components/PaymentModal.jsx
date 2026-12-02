import React, { useState } from 'react';
import { X, Lock, CheckCircle2, CreditCard, Smartphone, Globe, Banknote } from 'lucide-react';

export default function PaymentModal({
  open,
  onClose,
  gateway,
  totalDisplay,
  onConfirmPayment,
  processing,
}) {
  const [upiId, setUpiId] = useState('patron@okicici');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('09/29');
  const [cardCvc, setCardCvc] = useState('842');
  const [paypalEmail, setPaypalEmail] = useState('patron@example.com');

  if (!open || !gateway) return null;

  const handleConfirm = (e) => {
    e.preventDefault();
    let hint = gateway.name;
    if (gateway.id === 'upi') hint = `UPI ID: ${upiId}`;
    if (gateway.id === 'stripe' || gateway.id === 'razorpay') hint = `Card ending ${cardNumber.slice(-4)}`;
    if (gateway.id === 'paypal') hint = `PayPal: ${paypalEmail}`;
    if (gateway.id === 'cod') hint = 'Doorstep Cash / UPI';
    onConfirmPayment({ hint });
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
            <span className="text-xs text-[#a8a29e]">Amount Payable</span>
            <span className="text-2xl font-semibold text-[#e5c98b]">{totalDisplay}</span>
          </div>

          {gateway.id === 'upi' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#e5c98b]">
                <Smartphone className="w-4 h-4" />
                <span>Pay via Google Pay, PhonePe, Paytm or BHIM</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-[11px]">
                {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                  <button
                    key={app}
                    type="button"
                    onClick={() => setUpiId(`elixir@${app.toLowerCase()}`)}
                    className="py-2 rounded-lg bg-[#191920] border border-[#d4af37]/25 text-[#f5f0e6] hover:border-[#d4af37]"
                  >
                    {app}
                  </button>
                ))}
              </div>
              <div>
                <label className="block text-xs text-[#a8a29e] mb-1">Enter UPI ID / VPA</label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>
          )}

          {(gateway.id === 'stripe' || gateway.id === 'razorpay') && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#e5c98b]">
                <CreditCard className="w-4 h-4" />
                <span>
                  {gateway.id === 'stripe'
                    ? 'International Visa / Mastercard / Amex / Apple Pay'
                    : 'Indian Credit/Debit Cards & NetBanking'}
                </span>
              </div>
              <div>
                <label className="block text-xs text-[#a8a29e] mb-1">Card Number</label>
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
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
            <Lock className="w-3 h-3 text-[#d4af37]" /> 256-Bit Encrypted Checkout • Sandbox Test Mode Ready
          </p>
        </form>
      </div>
    </div>
  );
}

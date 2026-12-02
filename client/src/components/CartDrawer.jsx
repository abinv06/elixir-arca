import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCurrency } from '../context/CurrencyContext';

export default function CartDrawer() {
  const { items, subtotalInr, drawerOpen, setDrawerOpen, updateQuantity, removeFromCart } = useCart();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const freeIndiaThreshold = 999;
  const remaining = Math.max(0, freeIndiaThreshold - subtotalInr);
  const progress = Math.min(100, Math.round((subtotalInr / freeIndiaThreshold) * 100));

  const goToCheckout = () => {
    setDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={() => setDrawerOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#0f0f13] border-l border-[#d4af37]/25 h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#d4af37]" />
            <h2 className="font-serif-luxury text-2xl font-semibold text-[#f5f0e6]">
              Your Ritual Bag
            </h2>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-full text-[#a8a29e] hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-5 py-3 bg-[#15151b] border-b border-white/5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#e5c98b] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {remaining === 0
                ? 'Unlocked Free India Express Shipping!'
                : `Add ${formatPrice(remaining)} more for Free India Shipping`}
            </span>
            <span className="text-[#a8a29e]">{progress}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#b8860b] to-[#f3e2b3] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-12 h-12 text-[#d4af37]/40 mb-3" />
              <p className="font-serif-luxury text-2xl text-[#f5f0e6]">Your bag is empty</p>
              <p className="text-sm text-[#a8a29e] mt-1 max-w-xs">
                Discover small-batch botanical soaps, Miracle Oil, and sacred skin rituals.
              </p>
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/shop');
                }}
                className="mt-5 px-6 py-2.5 rounded-full gold-btn text-sm"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="flex gap-3.5 p-3 rounded-xl bg-[#16161b] border border-white/10"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 rounded-lg object-cover border border-[#d4af37]/20 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-serif-luxury text-lg font-medium text-[#f5f0e6] truncate">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-[#a8a29e]">{item.weight}</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.productId)}
                      className="text-[#a8a29e] hover:text-rose-400 p-1"
                      title="Remove"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg bg-[#0c0c0f] border border-white/10">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="p-1.5 text-[#a8a29e] hover:text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-medium text-[#f5f0e6]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="p-1.5 text-[#a8a29e] hover:text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#e5c98b]">
                      {formatPrice(item.priceInr * item.quantity, (item.priceUsd || 0) * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 border-t border-white/10 bg-[#121216] space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#a8a29e]">Subtotal</span>
              <span className="text-lg font-semibold text-[#f5f0e6]">
                {formatPrice(subtotalInr)}
              </span>
            </div>
            <p className="text-[11px] text-[#a8a29e]">
              Coupons &amp; global shipping calculated at checkout. Supports UPI, Razorpay, Stripe, PayPal &amp; COD.
            </p>
            <button
              onClick={goToCheckout}
              className="w-full py-3.5 rounded-xl gold-btn text-sm flex items-center justify-center gap-2"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

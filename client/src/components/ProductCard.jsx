import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Star, Sparkles } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

export default function ProductCard({ product }) {
  const { formatPrice } = useCurrency();
  const { addToCart } = useCart();
  const { notify } = useStore();

  const discountPct =
    product.mrpInr && product.mrpInr > product.priceInr
      ? Math.round(((product.mrpInr - product.priceInr) / product.mrpInr) * 100)
      : 0;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    notify(`${product.name} added to your ritual bag.`);
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group flex flex-col rounded-2xl bg-[#121216] border border-[#d4af37]/20 hover:border-[#d4af37]/55 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_40px_rgba(212,175,55,0.1)]"
    >
      <div className="relative aspect-square overflow-hidden bg-[#0b0b0e]">
        <img
          src={product.images?.[0] || '/images/miracle-oil.jpg'}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/80 via-transparent to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          {product.badge && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#09090b]/85 border border-[#d4af37]/35 text-[10px] font-medium tracking-wider uppercase text-[#e5c98b]">
              <Sparkles className="w-2.5 h-2.5" /> {product.badge}
            </span>
          )}
          {discountPct > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-[#d4af37] text-[#09090b] text-[10px] font-bold">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Out of stock overlay */}
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-black/65 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full border border-white/30 text-xs uppercase tracking-widest text-white">
              Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-[#a8a29e] mb-1.5">
          <span className="uppercase tracking-wider truncate">{product.categoryName}</span>
          <span className="inline-flex items-center gap-1 text-[#e5c98b] shrink-0">
            <Star className="w-3 h-3 fill-[#d4af37] text-[#d4af37]" />
            <span>{Number(product.rating || 5).toFixed(1)}</span>
            <span className="text-[#a8a29e]">({product.reviewCount || 0})</span>
          </span>
        </div>

        <h3 className="font-serif-luxury text-xl font-semibold text-[#f5f0e6] group-hover:text-[#e5c98b] transition-colors line-clamp-1">
          {product.name}
        </h3>
        <p className="text-xs text-[#a8a29e] mt-1 line-clamp-2 flex-1">
          {product.shortDescription || product.subtitle}
        </p>

        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-base sm:text-lg font-semibold text-[#f5f0e6]">
                {formatPrice(product.priceInr, product.priceUsd)}
              </span>
              {product.mrpInr > product.priceInr && (
                <span className="text-xs text-[#a8a29e] line-through">
                  {formatPrice(product.mrpInr, product.mrpUsd)}
                </span>
              )}
            </div>
            <span className="text-[10px] text-[#a8a29e]">{product.weight}</span>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stock <= 0}
            className="w-10 h-10 rounded-xl bg-[#1c1c22] border border-[#d4af37]/35 text-[#e5c98b] hover:bg-[#d4af37] hover:text-[#09090b] flex items-center justify-center transition disabled:opacity-40"
            title="Add to Bag"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>
    </Link>
  );
}

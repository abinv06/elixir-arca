import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Star,
  Plus,
  Minus,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Leaf,
  Globe,
  RotateCcw,
  Check,
  ChevronRight,
} from 'lucide-react';
import { api } from '../services/api';
import { useCurrency } from '../context/CurrencyContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import SeoHead from '../components/SeoHead';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();
  const { addToCart } = useCart();
  const { isAuthenticated, userToken, setAuthModalOpen } = useAuth();
  const { notify, refreshStore } = useStore();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [loading, setLoading] = useState(true);

  // Review Form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewCountry, setReviewCountry] = useState('India');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    setSelectedImage(0);
    setQuantity(1);
    api
      .getProduct(id)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related || []);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-square rounded-2xl bg-[#141418] animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 bg-[#141418] rounded animate-pulse" />
            <div className="h-6 w-1/3 bg-[#141418] rounded animate-pulse" />
            <div className="h-32 bg-[#141418] rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <h2 className="font-serif-luxury text-3xl text-[#f5f0e6]">Product not found</h2>
        <Link to="/shop" className="mt-4 inline-block px-6 py-2.5 rounded-full gold-btn text-sm">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/images/miracle-oil.jpg'];
  const discountPct =
    product.mrpInr > product.priceInr
      ? Math.round(((product.mrpInr - product.priceInr) / product.mrpInr) * 100)
      : 0;

  const handleBuyNow = () => {
    addToCart(product, quantity, false);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      notify('Please sign in with Phone & OTP to submit a verified rating.', 'info');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await api.addReview(
        product.id,
        {
          rating: reviewRating,
          title: reviewTitle,
          comment: reviewComment,
          country: reviewCountry,
        },
        userToken
      );
      setProduct(res.product);
      setReviewTitle('');
      setReviewComment('');
      refreshStore();
      notify('Thank you! Your botanical review has been published.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="bg-obsidian-marble min-h-screen py-8 sm:py-12">
      <SeoHead
        title={`${product.name} — ₹${product.priceInr} | Elixir Arca™`}
        description={product.shortDescription || product.description}
        type="product"
        image={images[0]}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.description || product.shortDescription,
          sku: product.sku,
          image: images.map((img) =>
            img.startsWith('http') ? img : `${window.location.origin}${img}`
          ),
          brand: { '@type': 'Brand', name: 'Elixir Arca™' },
          offers: {
            '@type': 'Offer',
            url: window.location.href,
            priceCurrency: 'INR',
            price: String(product.priceInr),
            availability:
              product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
          ...(product.reviewCount > 0
            ? {
                aggregateRating: {
                  '@type': 'AggregateRating',
                  ratingValue: String(product.rating),
                  reviewCount: String(product.reviewCount),
                },
              }
            : {}),
        }}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-[#a8a29e] mb-6 flex-wrap">
          <Link to="/" className="hover:text-[#d4af37]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to={`/shop?category=${product.categoryId}`} className="hover:text-[#d4af37]">
            {product.categoryName}
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#f5f0e6]">{product.name}</span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Multiple Images Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-[#101014] gold-border-glow">
              <img
                src={images[selectedImage]}
                alt={`${product.name} view ${selectedImage + 1}`}
                className="w-full h-full object-cover"
              />
              {discountPct > 0 && (
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#d4af37] text-[#09090b] text-xs font-bold">
                  Save {discountPct}%
                </span>
              )}
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition ${
                    selectedImage === idx
                      ? 'border-[#d4af37] ring-2 ring-[#d4af37]/30'
                      : 'border-white/10 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Details & Buy Controls */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-[#171510] border border-[#d4af37]/35 text-[11px] uppercase tracking-wider text-[#e5c98b]">
                  {product.categoryName}
                </span>
                {product.badge && (
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-[#f5f0e6]">
                    {product.badge}
                  </span>
                )}
                <span className="text-xs text-[#a8a29e]">SKU: {product.sku}</span>
              </div>

              <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#f5f0e6] mt-3">
                {product.name}
              </h1>
              <p className="text-sm text-[#e5c98b] mt-1">{product.subtitle}</p>

              {/* Rating Summary */}
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= Math.round(product.rating || 5)
                          ? 'fill-[#d4af37] text-[#d4af37]'
                          : 'text-white/20'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-medium text-[#f5f0e6]">
                  {Number(product.rating || 5).toFixed(1)}
                </span>
                <a href="#reviews" className="text-xs text-[#a8a29e] hover:text-[#d4af37] underline">
                  {product.reviewCount || 0} Verified Reviews
                </a>
              </div>
            </div>

            {/* Pricing */}
            <div className="p-4 rounded-2xl bg-[#121216] border border-[#d4af37]/25">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl font-semibold text-[#f5f0e6]">
                  {formatPrice(product.priceInr, product.priceUsd)}
                </span>
                {product.mrpInr > product.priceInr && (
                  <span className="text-lg text-[#a8a29e] line-through">
                    {formatPrice(product.mrpInr, product.mrpUsd)}
                  </span>
                )}
                <span className="text-xs text-emerald-400 font-medium">
                  {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}
                </span>
              </div>
              <p className="text-xs text-[#a8a29e] mt-1">
                Net Content: <strong className="text-[#f5f0e6]">{product.weight}</strong> • Inclusive of taxes • Ships worldwide
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#d5cfc5] leading-relaxed">
              {product.shortDescription}
            </p>

            {/* Quantity & Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="inline-flex items-center justify-between sm:justify-start rounded-xl bg-[#141418] border border-white/15 px-2 py-1.5">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-[#a8a29e] hover:text-white"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold text-[#f5f0e6]">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock || 20, q + 1))}
                  className="p-2 text-[#a8a29e] hover:text-white"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => {
                  addToCart(product, quantity);
                  notify(`${product.name} added to bag.`);
                }}
                disabled={product.stock <= 0}
                className="flex-1 py-3.5 px-6 rounded-xl border border-[#d4af37]/50 text-[#e5c98b] hover:bg-[#d4af37]/10 font-medium text-sm flex items-center justify-center gap-2 transition disabled:opacity-40"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Bag</span>
              </button>

              <button
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className="flex-1 py-3.5 px-6 rounded-xl gold-btn text-sm flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now</span>
              </button>
            </div>

            {/* Key Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-[#121216] border border-white/10 flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span className="text-[#d5cfc5]">India &amp; Global Delivery</span>
              </div>
              <div className="p-3 rounded-xl bg-[#121216] border border-white/10 flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span className="text-[#d5cfc5]">UPI, Stripe &amp; PayPal</span>
              </div>
              <div className="p-3 rounded-xl bg-[#121216] border border-white/10 flex items-center gap-2.5">
                <RotateCcw className="w-4 h-4 text-[#d4af37] shrink-0" />
                <span className="text-[#d5cfc5]">14-Day Return Support</span>
              </div>
            </div>

            {/* Detailed Tabs */}
            <div className="rounded-2xl bg-[#121216] border border-white/10 overflow-hidden">
              <div className="flex border-b border-white/10 overflow-x-auto">
                {[
                  { id: 'description', label: 'Description' },
                  { id: 'ingredients', label: 'Ingredients' },
                  { id: 'ritual', label: 'How to Use' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-5 py-3 text-xs sm:text-sm font-medium whitespace-nowrap transition border-b-2 ${
                      activeTab === tab.id
                        ? 'border-[#d4af37] text-[#e5c98b] bg-[#d4af37]/5'
                        : 'border-transparent text-[#a8a29e] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="p-5 text-sm text-[#d5cfc5] leading-relaxed">
                {activeTab === 'description' && (
                  <div className="space-y-3">
                    <p>{product.description}</p>
                    <p className="text-xs text-[#e5c98b]">
                      Recommended Skin Type: <span className="text-[#f5f0e6]">{product.skinType}</span>
                    </p>
                  </div>
                )}

                {activeTab === 'ingredients' && (
                  <ul className="space-y-2">
                    {(product.ingredients || []).map((ing) => (
                      <li key={ing} className="flex items-start gap-2">
                        <Leaf className="w-4 h-4 text-[#d4af37] mt-0.5 shrink-0" />
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab === 'ritual' && <p>{product.howToUse}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Ratings & Reviews Section */}
        <section id="reviews" className="mt-16 pt-12 border-t border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Write a Review */}
            <div className="lg:col-span-5">
              <div className="p-6 rounded-2xl bg-[#121216] border border-[#d4af37]/25 space-y-4">
                <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">
                  Rate &amp; Review This Ritual
                </h3>
                <p className="text-xs text-[#a8a29e]">
                  Share your experience with our botanical community worldwide.
                </p>

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs text-[#a8a29e] mb-1.5">Your Rating</label>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-1"
                        >
                          <Star
                            className={`w-6 h-6 transition ${
                              star <= reviewRating
                                ? 'fill-[#d4af37] text-[#d4af37]'
                                : 'text-white/20 hover:text-[#d4af37]/60'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#a8a29e] mb-1">Headline</label>
                      <input
                        type="text"
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        placeholder="e.g. Pure botanical bliss"
                        className="w-full rounded-xl bg-[#18181e] border border-white/10 px-3 py-2 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#a8a29e] mb-1">Country</label>
                      <input
                        type="text"
                        value={reviewCountry}
                        onChange={(e) => setReviewCountry(e.target.value)}
                        placeholder="India / UK / USA"
                        className="w-full rounded-xl bg-[#18181e] border border-white/10 px-3 py-2 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#a8a29e] mb-1">Your Review</label>
                    <textarea
                      rows={3}
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="How did this product feel on your skin?"
                      className="w-full rounded-xl bg-[#18181e] border border-white/10 px-3 py-2 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-3 rounded-xl gold-btn text-sm"
                  >
                    {submittingReview
                      ? 'Publishing...'
                      : isAuthenticated
                      ? 'Submit Rating & Review'
                      : 'Sign In with OTP to Review'}
                  </button>
                </form>
              </div>
            </div>

            {/* Reviews List */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-luxury text-3xl text-[#f5f0e6]">
                  Patron Reviews ({product.reviewCount || 0})
                </h3>
                <span className="text-sm text-[#e5c98b] font-semibold">
                  {Number(product.rating || 5).toFixed(1)} / 5.0 ★
                </span>
              </div>

              {(product.reviews || []).length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#121216] border border-white/10 text-center text-sm text-[#a8a29e]">
                  Be the first patron to review {product.name}.
                </div>
              ) : (
                <div className="space-y-4">
                  {product.reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-5 rounded-2xl bg-[#121216] border border-white/10 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-[#f5f0e6]">{rev.userName}</span>
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <Check className="w-2.5 h-2.5" /> Verified • {rev.country || 'Global'}
                          </span>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating ? 'fill-[#d4af37] text-[#d4af37]' : 'text-white/15'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {rev.title && (
                        <h4 className="text-sm font-semibold text-[#e5c98b]">{rev.title}</h4>
                      )}
                      <p className="text-sm text-[#d5cfc5]">{rev.comment}</p>
                      <p className="text-[11px] text-[#a8a29e]">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16 pt-12 border-t border-white/10">
            <h3 className="font-serif-luxury text-3xl text-[#f5f0e6] mb-6">
              Pair With Your Ritual
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

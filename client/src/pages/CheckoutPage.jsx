import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Tag,
  Globe,
  MapPin,
  CreditCard,
  ShieldCheck,
  Smartphone,
  Check,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useStore } from '../context/StoreContext';
import { api } from '../services/api';
import PaymentModal from '../components/PaymentModal';
import SeoHead from '../components/SeoHead';

const COUNTRIES = [
  'India',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Canada',
  'Australia',
  'Singapore',
  'Germany',
  'France',
  'Japan',
];

export default function CheckoutPage() {
  const { items, subtotalInr, clearCart } = useCart();
  const { user, userToken, isAuthenticated, setAuthModalOpen } = useAuth();
  const { currencyCode, formatPrice } = useCurrency();
  const { activeCoupons, notify, refreshStore } = useStore();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discountInr, setDiscountInr] = useState(0);
  const [couponError, setCouponError] = useState('');

  const [gateways, setGateways] = useState([]);
  const [liveConfigured, setLiveConfigured] = useState({ razorpay: false, stripe: false });
  const [selectedGatewayId, setSelectedGatewayId] = useState('upi');
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [upiString, setUpiString] = useState('');
  const [merchantUpiId, setMerchantUpiId] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [processingOrder, setProcessingOrder] = useState(false);
  const [searchParams] = useSearchParams();

  // Sync saved user profile address if available
  useEffect(() => {
    if (user) {
      const saved = user.addresses?.[0];
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || saved?.fullName || user.name || '',
        phone: prev.phone || saved?.phone || user.phone || '',
        email: prev.email || user.email || '',
        line1: prev.line1 || saved?.line1 || '',
        city: prev.city || saved?.city || '',
        state: prev.state || saved?.state || '',
        postalCode: prev.postalCode || saved?.postalCode || '',
        country: saved?.country || prev.country || 'India',
      }));
    }
  }, [user]);

  const isIndia = address.country.trim().toLowerCase() === 'india';
  const region = isIndia ? 'IN' : 'INTL';

  // Auto-check 6-digit Indian PIN code serviceability
  useEffect(() => {
    const pin = String(address.postalCode || '').trim();
    if (!isIndia || !/^[1-9][0-9]{5}$/.test(pin)) {
      setPincodeStatus(null);
      return;
    }
    let cancelled = false;
    setCheckingPincode(true);
    api
      .checkIndiaPincode(pin, selectedGatewayId === 'cod')
      .then((res) => {
        if (!cancelled) setPincodeStatus({ ok: true, ...res });
      })
      .catch((err) => {
        if (!cancelled) setPincodeStatus({ ok: false, error: err.message });
      })
      .finally(() => {
        if (!cancelled) setCheckingPincode(false);
      });
    return () => {
      cancelled = true;
    };
  }, [address.postalCode, isIndia, selectedGatewayId]);

  // Handle return from live Stripe Hosted Checkout
  useEffect(() => {
    const stripeSessionId = searchParams.get('stripe_session_id');
    if (!stripeSessionId || !userToken) return;
    const savedPending = sessionStorage.getItem('ea_pending_stripe');
    if (!savedPending) return;

    const pending = JSON.parse(savedPending);
    setProcessingOrder(true);
    api
      .verifyStripeSession(
        {
          sessionId: stripeSessionId,
          items: pending.items,
          shippingAddress: pending.shippingAddress,
          couponCode: pending.couponCode,
        },
        userToken
      )
      .then((res) => {
        sessionStorage.removeItem('ea_pending_stripe');
        clearCart();
        refreshStore();
        notify(`Order ${res.order.id} confirmed via Stripe!`);
        navigate(`/orders?placed=${res.order.id}`);
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setProcessingOrder(false));
  }, [searchParams, userToken]);

  // Fetch region-aware payment gateways
  useEffect(() => {
    api
      .getGateways(region)
      .then((res) => {
        setGateways(res.gateways || []);
        setLiveConfigured(res.liveConfigured || { razorpay: false, stripe: false });
        if (res.gateways?.length && !res.gateways.some((g) => g.id === selectedGatewayId)) {
          setSelectedGatewayId(res.gateways[0].id);
        }
      })
      .catch(console.error);
  }, [region]);

  const netSubtotal = Math.max(0, subtotalInr - discountInr);
  const shippingInr =
    items.length === 0
      ? 0
      : isIndia
      ? netSubtotal >= 999
        ? 0
        : 79
      : netSubtotal >= 8000
      ? 0
      : 1200;
  const totalInr = netSubtotal + shippingInr;

  const handleApplyCoupon = async (codeOverride = null) => {
    const codeToTry = (codeOverride ?? couponInput).trim();
    setCouponError('');
    if (!codeToTry) return;
    try {
      const res = await api.validateCoupon({ code: codeToTry, subtotalInr });
      setAppliedCoupon(res.coupon);
      setDiscountInr(res.discountInr);
      setCouponInput(res.coupon.code);
      notify(`Coupon ${res.coupon.code} applied!`);
    } catch (err) {
      setAppliedCoupon(null);
      setDiscountInr(0);
      setCouponError(err.message);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setDiscountInr(0);
    setCouponInput('');
    setCouponError('');
  };

  const selectedGateway = gateways.find((g) => g.id === selectedGatewayId);

  const loadRazorpaySdk = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setAuthModalOpen(true);
      notify('Please sign in or create an account to place your order.', 'info');
      return;
    }
    if (!address.fullName || !address.line1 || !address.city || !address.country) {
      notify('Please fill in your complete delivery address.', 'error');
      return;
    }

    const orderItems = items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
    const couponCode = appliedCoupon?.code || null;

    // UPI & Razorpay Cards flow
    if (selectedGatewayId === 'upi' || selectedGatewayId === 'razorpay') {
      setProcessingOrder(true);
      try {
        const res = await api.createRazorpayOrder(
          {
            items: orderItems,
            shippingAddress: address,
            couponCode,
            paymentMethodId: selectedGatewayId,
          },
          userToken
        );

        if (res.mode === 'live') {
          const loaded = await loadRazorpaySdk();
          if (!loaded) {
            notify('Failed to load Razorpay Checkout SDK. Check your connection.', 'error');
            setProcessingOrder(false);
            return;
          }
          const rzp = new window.Razorpay({
            key: res.keyId,
            amount: res.amount,
            currency: res.currency,
            name: 'ELIXIR ARCA™',
            description: 'Botanical Rituals Order',
            order_id: res.razorpayOrderId,
            prefill: {
              name: address.fullName,
              email: address.email || undefined,
              contact: address.phone,
            },
            theme: { color: '#D4AF37' },
            handler: async (response) => {
              try {
                const verified = await api.verifyRazorpayPayment(
                  {
                    ...response,
                    items: orderItems,
                    shippingAddress: address,
                    couponCode,
                    paymentMethodId: selectedGatewayId,
                  },
                  userToken
                );
                clearCart();
                refreshStore();
                notify(`Order ${verified.order.id} paid & confirmed!`);
                navigate(`/orders?placed=${verified.order.id}`);
              } catch (err) {
                notify(err.message, 'error');
              } finally {
                setProcessingOrder(false);
              }
            },
            modal: {
              ondismiss: () => setProcessingOrder(false),
            },
          });
          rzp.open();
          return;
        }

        // Sandbox preview with UPI QR & Card modal
        setUpiString(res.upiString || '');
        setMerchantUpiId(res.merchantUpiId || '');
        setProcessingOrder(false);
        setPaymentModalOpen(true);
      } catch (err) {
        notify(err.message, 'error');
        setProcessingOrder(false);
      }
      return;
    }

    // Stripe Global Cards flow
    if (selectedGatewayId === 'stripe') {
      setProcessingOrder(true);
      try {
        const res = await api.createStripeSession(
          {
            items: orderItems,
            shippingAddress: address,
            couponCode,
            originUrl: window.location.origin,
          },
          userToken
        );
        if (res.mode === 'live' && res.url) {
          sessionStorage.setItem(
            'ea_pending_stripe',
            JSON.stringify({ items: orderItems, shippingAddress: address, couponCode })
          );
          window.location.href = res.url;
          return;
        }
        setProcessingOrder(false);
        setPaymentModalOpen(true);
      } catch (err) {
        notify(err.message, 'error');
        setProcessingOrder(false);
      }
      return;
    }

    setPaymentModalOpen(true);
  };

  const handleConfirmPayment = async (paymentDetails) => {
    setProcessingOrder(true);
    try {
      const res = await api.createOrder(
        {
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          shippingAddress: address,
          couponCode: appliedCoupon?.code || null,
          paymentMethodId: selectedGatewayId,
          paymentDetails,
          currency: currencyCode,
        },
        userToken
      );
      setPaymentModalOpen(false);
      clearCart();
      refreshStore();
      notify(`Order ${res.order.id} placed successfully!`);
      navigate(`/orders?placed=${res.order.id}`);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setProcessingOrder(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="font-serif-luxury text-4xl text-[#f5f0e6]">Your Ritual Bag is Empty</h2>
        <p className="text-sm text-[#a8a29e] mt-2">
          Add artisanal soaps or facial alchemy elixirs before proceeding to checkout.
        </p>
        <Link to="/shop" className="mt-6 inline-block px-7 py-3 rounded-full gold-btn text-sm">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-obsidian-marble min-h-screen py-10 sm:py-14">
      <SeoHead title="Secure Checkout | Elixir Arca™" noindex />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">
            Secure Global Checkout
          </span>
          <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#f5f0e6] mt-1">
            Complete Your Ritual
          </h1>
        </div>

        {/* Account Sign-In Banner if not logged in */}
        {!isAuthenticated && (
          <div className="mb-8 p-5 rounded-2xl bg-[#18140d] border border-[#d4af37]/45 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Smartphone className="w-5 h-5 text-[#d4af37] mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-[#f5f0e6]">
                  Sign In or Create Your Account
                </h3>
                <p className="text-xs text-[#a8a29e] mt-0.5">
                  Sign in with your User ID &amp; password (or create a new account) to auto-fill delivery details, track orders, and manage returns.
                </p>
              </div>
            </div>
            <button
              onClick={() => setAuthModalOpen(true)}
              className="px-5 py-2.5 rounded-full gold-btn text-xs shrink-0"
            >
              Sign In / Create Account
            </button>
          </div>
        )}

        <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Shipping + Payment Gateways */}
          <div className="lg:col-span-7 space-y-6">
            {/* Shipping Details */}
            <div className="p-6 rounded-2xl bg-[#121216] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-luxury text-2xl text-[#f5f0e6] flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#d4af37]" />
                  Shipping Destination (India &amp; Worldwide)
                </h2>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#1a1812] border border-[#d4af37]/30 text-[#e5c98b]">
                  {isIndia ? '🇮🇳 Domestic India' : '🌍 International Express'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#a8a29e] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#a8a29e] mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    placeholder="+91 9876543210"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#a8a29e] mb-1">Country *</label>
                  <select
                    value={address.country}
                    onChange={(e) => setAddress({ ...address, country: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#a8a29e] mb-1">Email (for receipts)</label>
                  <input
                    type="email"
                    value={address.email}
                    onChange={(e) => setAddress({ ...address, email: e.target.value })}
                    placeholder="you@example.com"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#a8a29e] mb-1">Street Address / Apartment *</label>
                <input
                  type="text"
                  required
                  value={address.line1}
                  onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                  placeholder="House / Flat No., Street, Landmark"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-[#a8a29e] mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#a8a29e] mb-1">State / Province</label>
                  <input
                    type="text"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#a8a29e] mb-1">PIN / Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                  {isIndia && checkingPincode && (
                    <p className="text-[11px] text-[#a8a29e] mt-1">Checking India delivery ETA...</p>
                  )}
                  {isIndia && pincodeStatus && (
                    <p
                      className={`text-[11px] mt-1 ${
                        pincodeStatus.ok ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {pincodeStatus.ok
                        ? `✓ ${pincodeStatus.courierName} • Est. ${pincodeStatus.estimatedDays} days${
                            pincodeStatus.codAvailable ? ' • COD Available' : ''
                          }`
                        : pincodeStatus.error}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Gateways (India + Outside India) */}
            <div className="p-6 rounded-2xl bg-[#121216] border border-white/10 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="font-serif-luxury text-2xl text-[#f5f0e6] flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#d4af37]" />
                  Select Payment Gateway
                </h2>
                <span className="text-xs text-[#a8a29e] flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-[#d4af37]" />
                  {isIndia ? 'Showing Indian Gateways' : 'Showing International Gateways'}
                </span>
              </div>

              <div className="space-y-3">
                {gateways.map((gw) => {
                  const selected = selectedGatewayId === gw.id;
                  return (
                    <label
                      key={gw.id}
                      onClick={() => setSelectedGatewayId(gw.id)}
                      className={`block p-4 rounded-xl border cursor-pointer transition ${
                        selected
                          ? 'bg-[#1a1710] border-[#d4af37] shadow-[0_0_20px_rgba(212,175,55,0.1)]'
                          : 'bg-[#16161b] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center ${
                              selected ? 'border-[#d4af37] bg-[#d4af37]' : 'border-white/30'
                            }`}
                          >
                            {selected && <Check className="w-3 h-3 text-[#09090b]" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-[#f5f0e6]">
                                {gw.name}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#e5c98b]">
                                {gw.badge}
                              </span>
                            </div>
                            <p className="text-xs text-[#a8a29e] mt-1">{gw.description}</p>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {gw.methods.map((m) => (
                                <span
                                  key={m}
                                  className="text-[10px] px-2 py-0.5 rounded bg-black/40 text-[#d5cfc5] border border-white/10"
                                >
                                  {m}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Order Summary + Coupon */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 p-6 rounded-2xl bg-[#121216] border border-[#d4af37]/25 space-y-5">
              <h2 className="font-serif-luxury text-2xl text-[#f5f0e6]">Order Summary</h2>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-14 h-14 rounded-lg object-cover border border-white/10"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#f5f0e6] truncate">{item.name}</p>
                      <p className="text-xs text-[#a8a29e]">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-sm font-medium text-[#e5c98b]">
                      {formatPrice(item.priceInr * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon Box */}
              <div className="pt-4 border-t border-white/10 space-y-2.5">
                <label className="text-xs text-[#e5c98b] flex items-center gap-1.5 font-medium">
                  <Tag className="w-3.5 h-3.5" /> Apply Privilege Coupon
                </label>

                {appliedCoupon ? (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono font-bold text-emerald-300">
                        {appliedCoupon.code}
                      </span>
                      <p className="text-emerald-200/80 mt-0.5">{appliedCoupon.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-rose-300 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Enter code (e.g. ARCAGOLD15)"
                      className="flex-1 rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-xs text-[#f5f0e6] uppercase focus:outline-none focus:border-[#d4af37]"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      className="px-4 py-2 rounded-xl border border-[#d4af37]/40 text-xs text-[#e5c98b] hover:bg-[#d4af37]/10"
                    >
                      Apply
                    </button>
                  </div>
                )}

                {couponError && <p className="text-xs text-rose-400">{couponError}</p>}

                {!appliedCoupon && activeCoupons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeCoupons.slice(0, 3).map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleApplyCoupon(c.code)}
                        className="text-[10px] px-2.5 py-1 rounded-full bg-[#18181e] border border-[#d4af37]/25 text-[#e5c98b] hover:border-[#d4af37] inline-flex items-center gap-1"
                      >
                        <Sparkles className="w-2.5 h-2.5" /> {c.code}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="pt-4 border-t border-white/10 space-y-2 text-sm">
                <div className="flex justify-between text-[#a8a29e]">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotalInr)}</span>
                </div>
                {discountInr > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon Discount</span>
                    <span>-{formatPrice(discountInr)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#a8a29e]">
                  <span>{isIndia ? 'India Shipping' : 'DHL International Express'}</span>
                  <span>{shippingInr === 0 ? 'Complimentary' : formatPrice(shippingInr)}</span>
                </div>
                <div className="flex justify-between text-lg font-semibold text-[#f5f0e6] pt-3 border-t border-white/10">
                  <span>Total Payable (INR)</span>
                  <span className="text-[#e5c98b]">{formatPrice(totalInr)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl gold-btn text-sm flex items-center justify-center gap-2"
              >
                <span>
                  {isAuthenticated
                    ? `Pay ${formatPrice(totalInr)} via ${selectedGateway?.name?.split(' ')[0] || 'Gateway'}`
                    : 'Sign In / Create Account & Pay'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-center text-[#a8a29e] flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" /> 100% Authentic Botanicals • 14-Day Return Policy
              </p>
            </div>
          </div>
        </form>
      </div>

      <PaymentModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        gateway={selectedGateway}
        totalDisplay={formatPrice(totalInr)}
        upiString={upiString}
        merchantUpiId={merchantUpiId}
        onConfirmPayment={handleConfirmPayment}
        processing={processingOrder}
      />
    </div>
  );
}

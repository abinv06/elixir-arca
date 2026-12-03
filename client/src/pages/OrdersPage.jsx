import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Package,
  Truck,
  CheckCircle2,
  RotateCcw,
  CreditCard,
  MapPin,
  Clock,
  X,
  Smartphone,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useStore } from '../context/StoreContext';
import SeoHead from '../components/SeoHead';

const RETURN_REASONS = [
  'Damaged outer packaging or bottle during transit',
  'Received wrong product or variant',
  'Allergic reaction / skin sensitivity',
  'Seal broken or leakage noticed',
  'Quality did not meet expectations',
];

export default function OrdersPage() {
  const { isAuthenticated, user, userToken, setAuthModalOpen } = useAuth();
  const { formatPrice } = useCurrency();
  const { notify } = useStore();
  const [searchParams] = useSearchParams();
  const placedOrderId = searchParams.get('placed');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Return modal state
  const [returnTarget, setReturnTarget] = useState(null);
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [resolutionType, setResolutionType] = useState('Refund');
  const [notes, setNotes] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  const loadOrders = () => {
    if (!userToken) return;
    setLoading(true);
    api
      .getMyOrders(userToken)
      .then((res) => {
        setOrders(res.orders || []);
        if (placedOrderId) {
          const found = (res.orders || []).find((o) => o.id === placedOrderId);
          if (found) setSelectedOrder(found);
        } else if (res.orders?.length && !selectedOrder) {
          setSelectedOrder(res.orders[0]);
        }
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isAuthenticated) loadOrders();
  }, [isAuthenticated, userToken]);

  const handleSubmitReturn = async (e) => {
    e.preventDefault();
    if (!returnTarget) return;
    setSubmittingReturn(true);
    try {
      const res = await api.requestReturn(
        returnTarget.id,
        { reason, resolutionType, notes },
        userToken
      );
      setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      if (selectedOrder?.id === res.order.id) setSelectedOrder(res.order);
      setReturnTarget(null);
      setNotes('');
      notify(`Return request ${res.order.returnRequest.id} submitted!`);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="bg-obsidian-marble min-h-[75vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full p-8 rounded-2xl bg-[#121216] border border-[#d4af37]/30 text-center space-y-4">
          <Smartphone className="w-12 h-12 text-[#d4af37] mx-auto" />
          <h1 className="font-serif-luxury text-3xl text-[#f5f0e6]">Track Orders &amp; Returns</h1>
          <p className="text-sm text-[#a8a29e]">
            Sign in with your mobile number &amp; OTP to view order details, courier tracking, and submit returns.
          </p>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="w-full py-3 rounded-xl gold-btn text-sm"
          >
            Login with Phone &amp; OTP
          </button>
          <p className="text-[11px] text-[#a8a29e]">
            Tip: Use the demo patron button (+91 9876543210) inside the OTP modal to preview sample delivered orders!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-obsidian-marble min-h-screen py-10 sm:py-14">
      <SeoHead title="Orders & Returns | Elixir Arca™" noindex />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-[#d4af37]">
              Patron Sanctuary • {user?.phone}
            </span>
            <h1 className="font-serif-luxury text-4xl sm:text-5xl font-semibold text-[#f5f0e6] mt-1">
              Your Orders &amp; Returns
            </h1>
          </div>
          <Link
            to="/shop"
            className="px-5 py-2.5 rounded-full border border-[#d4af37]/40 text-xs text-[#e5c98b] hover:bg-[#d4af37]/10 self-start sm:self-auto"
          >
            Continue Shopping
          </Link>
        </div>

        {placedOrderId && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 flex items-center gap-3 text-sm text-emerald-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              Order <strong>{placedOrderId}</strong> has been confirmed! Our apothecary team is crafting your parcel.
            </span>
          </div>
        )}

        {loading ? (
          <div className="h-64 rounded-2xl bg-[#121216] animate-pulse" />
        ) : orders.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#121216] border border-white/10 text-center space-y-3">
            <Package className="w-12 h-12 text-[#d4af37]/40 mx-auto" />
            <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">No Orders Yet</h3>
            <p className="text-sm text-[#a8a29e]">Explore our botanical collection to begin your first ritual.</p>
            <Link to="/shop" className="inline-block mt-2 px-6 py-2.5 rounded-full gold-btn text-xs">
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Orders List */}
            <div className="lg:col-span-5 space-y-3">
              {orders.map((ord) => {
                const active = selectedOrder?.id === ord.id;
                return (
                  <button
                    key={ord.id}
                    onClick={() => setSelectedOrder(ord)}
                    className={`w-full text-left p-4 rounded-2xl border transition ${
                      active
                        ? 'bg-[#171510] border-[#d4af37]'
                        : 'bg-[#121216] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-[#e5c98b]">
                        {ord.id}
                      </span>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-medium ${
                          ord.orderStatus === 'Delivered'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : ord.orderStatus === 'Cancelled'
                            ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                            : 'bg-[#d4af37]/15 text-[#e5c98b] border border-[#d4af37]/30'
                        }`}
                      >
                        {ord.orderStatus}
                      </span>
                    </div>
                    <p className="text-xs text-[#a8a29e] mt-1">
                      {new Date(ord.createdAt).toLocaleDateString()} • {ord.items.length}{' '}
                      {ord.items.length === 1 ? 'item' : 'items'} • {ord.paymentGateway}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#f5f0e6]">
                        {formatPrice(ord.totalInr)}
                      </span>
                      {ord.returnRequest && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          Return: {ord.returnRequest.status}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Order Detail */}
            <div className="lg:col-span-7">
              {selectedOrder && (
                <div className="p-6 rounded-2xl bg-[#121216] border border-[#d4af37]/25 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                    <div>
                      <span className="text-xs text-[#a8a29e]">Order Reference</span>
                      <h2 className="font-serif-luxury text-3xl text-[#f5f0e6]">
                        {selectedOrder.id}
                      </h2>
                      <p className="text-xs text-[#a8a29e] mt-0.5">
                        Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                      </p>
                    </div>

                    {!selectedOrder.returnRequest && selectedOrder.orderStatus !== 'Cancelled' && (
                      <button
                        onClick={() => setReturnTarget(selectedOrder)}
                        className="px-4 py-2 rounded-xl border border-[#d4af37]/40 text-xs text-[#e5c98b] hover:bg-[#d4af37]/10 inline-flex items-center gap-1.5 self-start"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Request Return / Refund</span>
                      </button>
                    )}
                  </div>

                  {/* Return Status Banner */}
                  {selectedOrder.returnRequest && (
                    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                          <RotateCcw className="w-4 h-4" /> Return Request {selectedOrder.returnRequest.id}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 font-semibold">
                          {selectedOrder.returnRequest.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#f5f0e6]">
                        <strong>{selectedOrder.returnRequest.resolutionType}:</strong>{' '}
                        {selectedOrder.returnRequest.reason}
                      </p>
                      {selectedOrder.returnRequest.notes && (
                        <p className="text-xs text-[#a8a29e]">Note: {selectedOrder.returnRequest.notes}</p>
                      )}
                      {selectedOrder.returnRequest.adminNote && (
                        <p className="text-xs text-emerald-300 pt-1">
                          Concierge Update: {selectedOrder.returnRequest.adminNote}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Items */}
                  <div className="space-y-3">
                    <h3 className="text-xs uppercase tracking-wider text-[#d4af37]">Ritual Items</h3>
                    {selectedOrder.items.map((item, idx) => (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="flex items-center gap-3.5 p-3 rounded-xl bg-[#17171d] border border-white/5"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 rounded-lg object-cover border border-white/10"
                        />
                        <div className="flex-1 min-w-0">
                          <Link
                            to={`/product/${item.productId}`}
                            className="text-sm font-medium text-[#f5f0e6] hover:text-[#d4af37]"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-[#a8a29e]">
                            Qty {item.quantity} × {formatPrice(item.unitPriceInr)}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[#e5c98b]">
                          {formatPrice(item.totalInr)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Shipping & Payment Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-[#16161b] border border-white/10 space-y-1.5">
                      <p className="text-[#d4af37] font-semibold flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" /> Delivery Address
                      </p>
                      <p className="text-[#f5f0e6] font-medium">
                        {selectedOrder.shippingAddress.fullName}
                      </p>
                      <p className="text-[#a8a29e]">{selectedOrder.shippingAddress.line1}</p>
                      <p className="text-[#a8a29e]">
                        {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state}{' '}
                        {selectedOrder.shippingAddress.postalCode}
                      </p>
                      <p className="text-[#e5c98b]">{selectedOrder.shippingAddress.country}</p>
                    </div>

                    <div className="p-4 rounded-xl bg-[#16161b] border border-white/10 space-y-1.5">
                      <p className="text-[#d4af37] font-semibold flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5" /> Payment &amp; Courier
                      </p>
                      <p className="text-[#f5f0e6]">
                        {selectedOrder.paymentGateway} ({selectedOrder.paymentStatus})
                      </p>
                      <p className="text-[#a8a29e] font-mono text-[11px]">
                        Txn: {selectedOrder.transactionId}
                      </p>
                      <p className="text-[#a8a29e] flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5 text-[#d4af37]" /> {selectedOrder.courier}
                      </p>
                      {selectedOrder.trackingNumber && (
                        <p className="text-[#e5c98b] font-mono">
                          Tracking: {selectedOrder.trackingNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Totals Breakdown */}
                  <div className="p-4 rounded-xl bg-[#0e0e12] border border-white/10 text-xs space-y-1.5">
                    <div className="flex justify-between text-[#a8a29e]">
                      <span>Subtotal</span>
                      <span>{formatPrice(selectedOrder.subtotalInr)}</span>
                    </div>
                    {selectedOrder.discountInr > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Coupon ({selectedOrder.couponCode})</span>
                        <span>-{formatPrice(selectedOrder.discountInr)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#a8a29e]">
                      <span>Shipping</span>
                      <span>
                        {selectedOrder.shippingInr === 0
                          ? 'Complimentary'
                          : formatPrice(selectedOrder.shippingInr)}
                      </span>
                    </div>
                    <div className="flex justify-between text-base font-semibold text-[#f5f0e6] pt-2 border-t border-white/10">
                      <span>Total Paid (INR)</span>
                      <span className="text-[#e5c98b]">
                        {formatPrice(selectedOrder.totalInr)}
                      </span>
                    </div>
                  </div>

                  {/* Status Timeline */}
                  <div className="space-y-3">
                    <h3 className="text-xs uppercase tracking-wider text-[#d4af37] flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Order Timeline
                    </h3>
                    <div className="space-y-2.5 pl-3 border-l border-[#d4af37]/30">
                      {(selectedOrder.statusHistory || []).map((step, i) => (
                        <div key={i} className="relative pl-4">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#d4af37] absolute -left-[21px] top-1" />
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#f5f0e6]">{step.status}</span>
                            <span className="text-[#a8a29e] text-[11px]">
                              {new Date(step.timestamp).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-xs text-[#a8a29e]">{step.note}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Return Request Modal */}
      {returnTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setReturnTarget(null)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#111115] border border-[#d4af37]/35 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">
                Return / Replacement ({returnTarget.id})
              </h3>
              <button onClick={() => setReturnTarget(null)} className="text-[#a8a29e] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReturn} className="space-y-4">
              <div>
                <label className="block text-xs text-[#a8a29e] mb-1.5">Resolution Preference</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {['Refund', 'Replacement'].map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setResolutionType(type)}
                      className={`py-2.5 rounded-xl text-xs font-medium border transition ${
                        resolutionType === type
                          ? 'bg-[#d4af37]/20 border-[#d4af37] text-[#e5c98b]'
                          : 'bg-[#18181e] border-white/10 text-[#a8a29e]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#a8a29e] mb-1.5">Reason for Return</label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                >
                  {RETURN_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-[#a8a29e] mb-1.5">Additional Details</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe the issue or preferred pickup window..."
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReturn}
                className="w-full py-3 rounded-xl gold-btn text-sm"
              >
                {submittingReturn ? 'Submitting Request...' : 'Submit Return Request'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

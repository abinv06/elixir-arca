import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  RotateCcw,
  FolderTree,
  Tag,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Upload,
  X,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import SeoHead from '../components/SeoHead';

const EMPTY_PRODUCT = {
  name: '',
  subtitle: '',
  categoryId: 'artisanal-soaps',
  sku: '',
  priceInr: '',
  mrpInr: '',
  priceUsd: '',
  mrpUsd: '',
  weight: '115g / 4.0 oz',
  stock: 25,
  badge: 'Botanical Edition',
  featured: true,
  bestseller: false,
  shortDescription: '',
  description: '',
  ingredients: '',
  howToUse: '',
  skinType: 'All Skin Types',
  images: ['/images/soap-sandalwood.jpg'],
};

export default function AdminPage() {
  const { admin, adminToken, isAdminAuthenticated, loginAdmin, logoutAdmin } = useAuth();
  const { notify, refreshStore } = useStore();

  // Login form (User ID or Email + Password)
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Admin account & password change form
  const [accountForm, setAccountForm] = useState({
    newUserId: '',
    newName: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingAccount, setSavingAccount] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [orderFilter, setOrderFilter] = useState('all');

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);

  // Category form
  const [catForm, setCatForm] = useState({ name: '', description: '', image: '/images/miracle-oil.jpg' });

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountType: 'percent',
    value: '',
    minOrderInr: 499,
    maxDiscountInr: 1500,
  });

  // Order / Return update modal
  const [editingOrder, setEditingOrder] = useState(null);
  const [shippingPartner, setShippingPartner] = useState('manual');
  const [bookingShipment, setBookingShipment] = useState(false);
  const [orderStatusForm, setOrderStatusForm] = useState({
    orderStatus: 'Confirmed',
    trackingNumber: '',
    courier: '',
    note: '',
  });
  const [returnStatusForm, setReturnStatusForm] = useState({
    status: 'Approved',
    adminNote: '',
  });

  const fetchAllAdminData = useCallback(async () => {
    if (!adminToken) return;
    try {
      const [dashRes, prodRes, ordRes, coupRes, contRes] = await Promise.all([
        api.adminDashboard(adminToken),
        api.adminGetProducts(adminToken),
        api.adminGetOrders({}, adminToken),
        api.adminGetCoupons(adminToken),
        api.adminGetContacts(adminToken),
      ]);
      setDashboard(dashRes);
      setProducts(prodRes.products || []);
      setCategories(prodRes.categories || []);
      setOrders(ordRes.orders || []);
      setShippingPartner(ordRes.shippingPartner || 'manual');
      setCoupons(coupRes.coupons || []);
      setContacts(contRes.contacts || []);
    } catch (err) {
      notify(err.message, 'error');
      if (err.message.toLowerCase().includes('authorization')) {
        logoutAdmin();
      }
    }
  }, [adminToken, logoutAdmin, notify]);

  useEffect(() => {
    if (isAdminAuthenticated) {
      fetchAllAdminData();
      setAccountForm((prev) => ({
        ...prev,
        newUserId: admin?.userId || 'elixiradmin',
        newName: admin?.name || '',
      }));
    }
  }, [isAdminAuthenticated, fetchAllAdminData, admin]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await api.adminLogin({ identifier, password });
      loginAdmin(res.token, res.admin);
      setPassword('');
      notify('Welcome to Elixir Arca Admin Atelier.');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    if (accountForm.newPassword && accountForm.newPassword !== accountForm.confirmPassword) {
      notify('New password and confirmation do not match.', 'error');
      return;
    }
    setSavingAccount(true);
    try {
      const res = await api.adminUpdateAccount(
        {
          currentPassword: accountForm.currentPassword,
          newPassword: accountForm.newPassword || undefined,
          newUserId: accountForm.newUserId,
          newName: accountForm.newName,
        },
        adminToken
      );
      loginAdmin(adminToken, res.admin);
      setAccountForm((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
      notify('Admin credentials updated successfully!');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSavingAccount(false);
    }
  };

  const openAddProduct = () => {
    setEditingProductId(null);
    setProductForm({
      ...EMPTY_PRODUCT,
      categoryId: categories[0]?.id || 'artisanal-soaps',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingProductId(prod.id);
    setProductForm({
      name: prod.name || '',
      subtitle: prod.subtitle || '',
      categoryId: prod.categoryId || 'artisanal-soaps',
      sku: prod.sku || '',
      priceInr: prod.priceInr || '',
      mrpInr: prod.mrpInr || '',
      priceUsd: prod.priceUsd || '',
      mrpUsd: prod.mrpUsd || '',
      weight: prod.weight || '',
      stock: prod.stock ?? 0,
      badge: prod.badge || '',
      featured: Boolean(prod.featured),
      bestseller: Boolean(prod.bestseller),
      shortDescription: prod.shortDescription || '',
      description: prod.description || '',
      ingredients: Array.isArray(prod.ingredients) ? prod.ingredients.join(', ') : '',
      howToUse: prod.howToUse || '',
      skinType: prod.skinType || '',
      images: prod.images?.length ? [...prod.images] : ['/images/miracle-oil.jpg'],
    });
    setProductModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    setUploadingImages(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach((f) => formData.append('images', f));
      const res = await api.adminUploadImages(formData, adminToken);
      setProductForm((prev) => ({
        ...prev,
        images: [...prev.images, ...(res.urls || [])],
      }));
      notify(`${res.urls?.length || 0} image(s) uploaded!`);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setUploadingImages(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProductId) {
        await api.adminUpdateProduct(editingProductId, productForm, adminToken);
        notify('Product updated successfully.');
      } else {
        await api.adminCreateProduct(productForm, adminToken);
        notify('New product added to Elixir Arca catalog!');
      }
      setProductModalOpen(false);
      await fetchAllAdminData();
      refreshStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Remove "${name}" permanently from the store?`)) return;
    try {
      await api.adminDeleteProduct(id, adminToken);
      notify(`${name} removed.`);
      await fetchAllAdminData();
      refreshStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    try {
      await api.adminCreateCategory(catForm, adminToken);
      setCatForm({ name: '', description: '', image: '/images/miracle-oil.jpg' });
      notify('Category created!');
      await fetchAllAdminData();
      refreshStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await api.adminDeleteCategory(id, adminToken);
      notify(`Category "${name}" deleted.`);
      await fetchAllAdminData();
      refreshStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const openOrderEditor = (ord) => {
    setEditingOrder(ord);
    setOrderStatusForm({
      orderStatus: ord.orderStatus,
      trackingNumber: ord.trackingNumber || '',
      courier: ord.courier || '',
      note: '',
    });
    if (ord.returnRequest) {
      setReturnStatusForm({
        status: ord.returnRequest.status,
        adminNote: ord.returnRequest.adminNote || '',
      });
    }
  };

  const handleBookIndiaShipment = async () => {
    if (!editingOrder) return;
    setBookingShipment(true);
    try {
      const res = await api.adminBookIndiaShipment(editingOrder.id, adminToken);
      setEditingOrder(res.order);
      setOrderStatusForm((prev) => ({
        ...prev,
        orderStatus: res.order.orderStatus,
        trackingNumber: res.order.trackingNumber || '',
        courier: res.order.courier || '',
      }));
      notify(`Booked via ${res.booking.partner}! AWB: ${res.booking.trackingNumber}`);
      await fetchAllAdminData();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBookingShipment(false);
    }
  };

  const handleSaveOrderStatus = async (e) => {
    e.preventDefault();
    try {
      const res = await api.adminUpdateOrderStatus(editingOrder.id, orderStatusForm, adminToken);
      setEditingOrder(res.order);
      notify(`Order ${editingOrder.id} status updated!`);
      await fetchAllAdminData();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSaveReturnStatus = async (e) => {
    e.preventDefault();
    try {
      const res = await api.adminUpdateReturnStatus(editingOrder.id, returnStatusForm, adminToken);
      setEditingOrder(res.order);
      notify(`Return status updated to ${returnStatusForm.status}!`);
      await fetchAllAdminData();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.adminCreateCoupon(couponForm, adminToken);
      setCouponForm({
        code: '',
        description: '',
        discountType: 'percent',
        value: '',
        minOrderInr: 499,
        maxDiscountInr: 1500,
      });
      notify('Coupon created!');
      await fetchAllAdminData();
      refreshStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleToggleCoupon = async (c) => {
    try {
      await api.adminUpdateCoupon(c.id, { active: !c.active }, adminToken);
      await fetchAllAdminData();
      refreshStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      await api.adminDeleteCoupon(id, adminToken);
      notify('Coupon deleted.');
      await fetchAllAdminData();
      refreshStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleToggleInquiry = async (inq) => {
    try {
      await api.adminUpdateContact(
        inq.id,
        { status: inq.status === 'Open' ? 'Resolved' : 'Open' },
        adminToken
      );
      await fetchAllAdminData();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  // ADMIN LOGIN GATE
  if (!isAdminAuthenticated) {
    return (
      <div className="bg-obsidian-marble min-h-[82vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-[#111115] border border-[#d4af37]/35 shadow-2xl p-6 sm:p-8 space-y-5">
          <div className="text-center">
            <p className="text-[11px] tracking-[0.25em] uppercase text-[#d4af37] mb-1">
              ELIXIR ARCA • BOTANICAL RITUALS
            </p>
            <h1 className="font-serif-luxury text-3xl gold-gradient-text font-semibold">
              Admin Atelier Login
            </h1>
            <p className="text-xs text-[#a8a29e] mt-1">
              Manage products, categories, orders, returns, coupons &amp; global inquiries
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-[#a8a29e] mb-1">Admin User ID or Email</label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter User ID or admin email"
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#a8a29e] mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl gold-btn text-sm flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{loginLoading ? 'Authenticating...' : 'Sign In to Admin Portal'}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    if (orderFilter === 'all') return true;
    if (orderFilter === 'returns') return Boolean(o.returnRequest);
    return o.orderStatus === orderFilter;
  });

  const stats = dashboard?.stats || {};

  return (
    <div className="bg-obsidian-marble min-h-screen py-8 sm:py-10">
      <SeoHead title="Admin Atelier | Elixir Arca™" noindex />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#d4af37]/20">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] text-[#d4af37]">
              Elixir Arca™ Management Console
            </span>
            <h1 className="font-serif-luxury text-3xl sm:text-4xl text-[#f5f0e6] mt-0.5">
              Welcome, {admin?.name || 'Admin'}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={openAddProduct}
              className="px-4 py-2 rounded-xl gold-btn text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
            <button
              onClick={logoutAdmin}
              className="px-4 py-2 rounded-xl border border-white/15 text-xs text-[#a8a29e] hover:text-rose-400 inline-flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'orders', label: `Orders & Returns (${orders.length})`, icon: ShoppingCart },
            { id: 'products', label: `Products (${products.length})`, icon: Package },
            { id: 'categories', label: `Categories (${categories.length})`, icon: FolderTree },
            { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Tag },
            { id: 'contacts', label: `Inquiries (${contacts.length})`, icon: MessageSquare },
            { id: 'security', label: 'Account & Password', icon: KeyRound },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 transition ${
                activeTab === tab.id
                  ? 'gold-btn'
                  : 'bg-[#131318] border border-white/10 text-[#d5cfc5] hover:border-[#d4af37]/45'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: 'Total Revenue (INR)',
                  value: `₹${Number(stats.totalRevenueInr || 0).toLocaleString('en-IN')}`,
                  sub: `${stats.domesticOrders || 0} India • ${stats.internationalOrders || 0} Global`,
                },
                {
                  label: 'Total Orders',
                  value: stats.totalOrders || 0,
                  sub: 'All domestic & international',
                },
                {
                  label: 'Active Returns',
                  value: stats.pendingReturnsCount || 0,
                  sub: 'Awaiting review / pickup',
                },
                {
                  label: 'Catalog & Inquiries',
                  value: `${stats.totalProducts || 0} SKUs`,
                  sub: `${stats.openInquiries || 0} open contact messages`,
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="p-5 rounded-2xl bg-[#121216] border border-[#d4af37]/25"
                >
                  <p className="text-xs text-[#a8a29e]">{kpi.label}</p>
                  <p className="font-serif-luxury text-3xl text-[#e5c98b] font-semibold mt-1">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] text-[#a8a29e] mt-1">{kpi.sub}</p>
                </div>
              ))}
            </div>

            {/* Recent Orders & Return Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-[#121216] border border-white/10 space-y-3">
                <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">Recent Orders</h3>
                <div className="space-y-2.5">
                  {orders.slice(0, 5).map((ord) => (
                    <div
                      key={ord.id}
                      onClick={() => {
                        setActiveTab('orders');
                        openOrderEditor(ord);
                      }}
                      className="p-3 rounded-xl bg-[#17171d] border border-white/5 hover:border-[#d4af37]/40 cursor-pointer flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-mono font-semibold text-[#e5c98b]">{ord.id}</span>
                        <span className="text-[#a8a29e] ml-2">
                          {ord.customerName} ({ord.shippingAddress?.country})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[#f5f0e6] font-medium">{ord.totalDisplay}</span>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px]">
                          {ord.orderStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#121216] border border-white/10 space-y-3">
                <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">Return Requests</h3>
                {orders.filter((o) => o.returnRequest).length === 0 ? (
                  <p className="text-xs text-[#a8a29e]">No active return requests.</p>
                ) : (
                  <div className="space-y-2.5">
                    {orders
                      .filter((o) => o.returnRequest)
                      .map((ord) => (
                        <div
                          key={ord.id}
                          onClick={() => {
                            setActiveTab('orders');
                            openOrderEditor(ord);
                          }}
                          className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 cursor-pointer flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-mono text-amber-300 font-semibold">
                              {ord.returnRequest.id}
                            </span>
                            <span className="text-[#f5f0e6] ml-2">
                              {ord.id} • {ord.returnRequest.resolutionType}
                            </span>
                            <p className="text-[11px] text-[#a8a29e] mt-0.5">
                              {ord.returnRequest.reason}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[10px]">
                            {ord.returnRequest.status}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ORDERS & RETURNS TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {['all', 'Placed', 'Crafted & Packed', 'Shipped', 'Delivered', 'returns'].map((f) => (
                <button
                  key={f}
                  onClick={() => setOrderFilter(f)}
                  className={`px-3.5 py-1.5 rounded-full text-xs border transition ${
                    orderFilter === f
                      ? 'bg-[#d4af37]/20 border-[#d4af37] text-[#e5c98b]'
                      : 'bg-[#121216] border-white/10 text-[#a8a29e]'
                  }`}
                >
                  {f === 'all' ? 'All Orders' : f === 'returns' ? 'With Returns Only' : f}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#121216]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#18181e] text-[#a8a29e] uppercase">
                  <tr>
                    <th className="p-3.5">Order ID</th>
                    <th className="p-3.5">Patron &amp; Region</th>
                    <th className="p-3.5">Gateway</th>
                    <th className="p-3.5">Total</th>
                    <th className="p-3.5">Order Status</th>
                    <th className="p-3.5">Return</th>
                    <th className="p-3.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-white/5">
                      <td className="p-3.5 font-mono text-[#e5c98b] font-semibold">{ord.id}</td>
                      <td className="p-3.5">
                        <p className="text-[#f5f0e6] font-medium">{ord.customerName}</p>
                        <p className="text-[#a8a29e]">
                          {ord.customerPhone} • {ord.shippingAddress?.country}
                        </p>
                      </td>
                      <td className="p-3.5 text-[#d5cfc5]">
                        <p>{ord.paymentGateway}</p>
                        <p className="text-[10px] text-[#a8a29e]">{ord.paymentStatus}</p>
                      </td>
                      <td className="p-3.5 font-semibold text-[#f5f0e6]">
                        {ord.totalDisplay || `₹${ord.totalInr}`}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-full bg-white/10 text-[#f5f0e6]">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="p-3.5">
                        {ord.returnRequest ? (
                          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            {ord.returnRequest.status}
                          </span>
                        ) : (
                          <span className="text-[#a8a29e]">—</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => openOrderEditor(ord)}
                          className="px-3 py-1.5 rounded-lg border border-[#d4af37]/40 text-[#e5c98b] hover:bg-[#d4af37]/10"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-luxury text-2xl text-[#f5f0e6]">
                Catalog Inventory ({products.length})
              </h2>
              <button
                onClick={openAddProduct}
                className="px-4 py-2 rounded-xl gold-btn text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add New Product
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((prod) => (
                <div
                  key={prod.id}
                  className="p-4 rounded-2xl bg-[#121216] border border-white/10 flex gap-4"
                >
                  <img
                    src={prod.images?.[0] || '/images/miracle-oil.jpg'}
                    alt={prod.name}
                    className="w-20 h-20 rounded-xl object-cover border border-[#d4af37]/20 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#d4af37]">
                      {prod.categoryName}
                    </p>
                    <h3 className="font-serif-luxury text-xl text-[#f5f0e6] truncate">
                      {prod.name}
                    </h3>
                    <p className="text-xs text-[#a8a29e]">
                      ₹{prod.priceInr} • Stock: {prod.stock}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        onClick={() => openEditProduct(prod)}
                        className="px-3 py-1 rounded-lg bg-[#1a1a22] border border-white/10 text-xs text-[#e5c98b] hover:border-[#d4af37] inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(prod.id, prod.name)}
                        className="px-3 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 hover:bg-rose-500/20 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CATEGORIES TAB */}
        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddCategory}
              className="lg:col-span-4 p-5 rounded-2xl bg-[#121216] border border-[#d4af37]/25 space-y-3 h-fit"
            >
              <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">Add Category</h3>
              <input
                type="text"
                required
                value={catForm.name}
                onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                placeholder="Category Name (e.g. Body Elixirs)"
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-sm text-[#f5f0e6]"
              />
              <textarea
                rows={3}
                value={catForm.description}
                onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                placeholder="Short category description..."
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-sm text-[#f5f0e6]"
              />
              <input
                type="text"
                value={catForm.image}
                onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
                placeholder="Image URL (e.g. /images/miracle-oil.jpg)"
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-sm text-[#f5f0e6]"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl gold-btn text-xs">
                Create Category
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-4 rounded-2xl bg-[#121216] border border-white/10 flex items-start gap-3"
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-16 h-16 rounded-xl object-cover border border-white/10 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif-luxury text-xl text-[#f5f0e6]">{cat.name}</h4>
                    <p className="text-xs text-[#a8a29e] line-clamp-2">{cat.description}</p>
                    <button
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                      className="mt-2 text-xs text-rose-400 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Delete Category
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COUPONS TAB */}
        {activeTab === 'coupons' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateCoupon}
              className="lg:col-span-4 p-5 rounded-2xl bg-[#121216] border border-[#d4af37]/25 space-y-3 h-fit"
            >
              <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">Create Promo Coupon</h3>
              <input
                type="text"
                required
                value={couponForm.code}
                onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                placeholder="CODE (e.g. LUXURY20)"
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-sm text-[#f5f0e6] uppercase"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={couponForm.discountType}
                  onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })}
                  className="rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-sm text-[#f5f0e6]"
                >
                  <option value="percent">Percent (%)</option>
                  <option value="flat">Flat (INR ₹)</option>
                </select>
                <input
                  type="number"
                  required
                  value={couponForm.value}
                  onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                  placeholder="Value"
                  className="rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-sm text-[#f5f0e6]"
                />
              </div>
              <input
                type="number"
                value={couponForm.minOrderInr}
                onChange={(e) => setCouponForm({ ...couponForm, minOrderInr: e.target.value })}
                placeholder="Min Order (INR)"
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-sm text-[#f5f0e6]"
              />
              <input
                type="text"
                value={couponForm.description}
                onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                placeholder="Short description"
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-sm text-[#f5f0e6]"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl gold-btn text-xs">
                Create Coupon
              </button>
            </form>

            <div className="lg:col-span-8 space-y-3">
              {coupons.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-[#121216] border border-white/10 flex items-center justify-between gap-4"
                >
                  <div>
                    <span className="font-mono text-base font-bold text-[#e5c98b]">{c.code}</span>
                    <p className="text-xs text-[#a8a29e]">{c.description}</p>
                    <p className="text-[11px] text-[#d5cfc5] mt-0.5">
                      {c.discountType === 'percent' ? `${c.value}% Off` : `₹${c.value} Flat Off`} • Min
                      ₹{c.minOrderInr}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleCoupon(c)}
                      className={`px-3 py-1 rounded-full text-xs ${
                        c.active
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-white/10 text-[#a8a29e]'
                      }`}
                    >
                      {c.active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      onClick={() => handleDeleteCoupon(c.id)}
                      className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT INQUIRIES TAB */}
        {activeTab === 'contacts' && (
          <div className="space-y-3">
            {contacts.length === 0 ? (
              <p className="text-sm text-[#a8a29e]">No customer messages yet.</p>
            ) : (
              contacts.map((c) => (
                <div
                  key={c.id}
                  className="p-5 rounded-2xl bg-[#121216] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-[#f5f0e6]">{c.subject}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${
                          c.status === 'Open'
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#e5c98b]">
                      {c.name} • {c.email} {c.phone && `• ${c.phone}`}
                    </p>
                    <p className="text-sm text-[#d5cfc5]">{c.message}</p>
                  </div>

                  <button
                    onClick={() => handleToggleInquiry(c)}
                    className="px-4 py-2 rounded-xl border border-[#d4af37]/35 text-xs text-[#e5c98b] hover:bg-[#d4af37]/10 shrink-0"
                  >
                    Mark {c.status === 'Open' ? 'Resolved' : 'Open'}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* ACCOUNT & PASSWORD SECURITY TAB */}
        {activeTab === 'security' && (
          <div className="max-w-xl">
            <form
              onSubmit={handleUpdateAccount}
              className="p-6 rounded-2xl bg-[#121216] border border-[#d4af37]/25 space-y-4"
            >
              <div>
                <h2 className="font-serif-luxury text-2xl text-[#f5f0e6]">
                  Admin Credentials &amp; Password
                </h2>
                <p className="text-xs text-[#a8a29e] mt-1">
                  Update your Admin User ID, display name, or rotate your password anytime.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-[#a8a29e] mb-1">Admin Email (Primary)</label>
                  <input
                    type="text"
                    disabled
                    value={admin?.email || ''}
                    className="w-full rounded-xl bg-[#0e0e12] border border-white/10 px-3 py-2.5 text-[#a8a29e]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">Admin User ID</label>
                  <input
                    type="text"
                    required
                    value={accountForm.newUserId}
                    onChange={(e) => setAccountForm({ ...accountForm, newUserId: e.target.value })}
                    placeholder="elixiradmin"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block text-[#a8a29e] mb-1">Display Name</label>
                <input
                  type="text"
                  value={accountForm.newName}
                  onChange={(e) => setAccountForm({ ...accountForm, newName: e.target.value })}
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="pt-3 border-t border-white/10 space-y-3 text-xs">
                <div>
                  <label className="block text-[#a8a29e] mb-1">Current Password *</label>
                  <input
                    type="password"
                    required
                    value={accountForm.currentPassword}
                    onChange={(e) =>
                      setAccountForm({ ...accountForm, currentPassword: e.target.value })
                    }
                    placeholder="Enter current password to confirm changes"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#a8a29e] mb-1">
                      New Password (min 8 chars)
                    </label>
                    <input
                      type="password"
                      minLength={8}
                      value={accountForm.newPassword}
                      onChange={(e) =>
                        setAccountForm({ ...accountForm, newPassword: e.target.value })
                      }
                      placeholder="Leave blank to keep current"
                      className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[#a8a29e] mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      value={accountForm.confirmPassword}
                      onChange={(e) =>
                        setAccountForm({ ...accountForm, confirmPassword: e.target.value })
                      }
                      placeholder="Re-enter new password"
                      className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingAccount}
                className="w-full py-3 rounded-xl gold-btn text-sm"
              >
                {savingAccount ? 'Updating Credentials...' : 'Save Admin Credentials'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setProductModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-[#111115] border border-[#d4af37]/35 p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => setProductModalOpen(false)}
                className="text-[#a8a29e] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a8a29e] mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">Category *</label>
                  <select
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a8a29e] mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={productForm.subtitle}
                    onChange={(e) => setProductForm({ ...productForm, subtitle: e.target.value })}
                    placeholder="ELIXIR ARCA™ | ..."
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">Badge / Tag</label>
                  <input
                    type="text"
                    value={productForm.badge}
                    onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[#a8a29e] mb-1">Price (INR ₹) *</label>
                  <input
                    type="number"
                    required
                    value={productForm.priceInr}
                    onChange={(e) => setProductForm({ ...productForm, priceInr: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">MRP (INR ₹)</label>
                  <input
                    type="number"
                    value={productForm.mrpInr}
                    onChange={(e) => setProductForm({ ...productForm, mrpInr: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">Price (USD $)</label>
                  <input
                    type="number"
                    value={productForm.priceUsd}
                    onChange={(e) => setProductForm({ ...productForm, priceUsd: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">Stock Qty</label>
                  <input
                    type="number"
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a8a29e] mb-1">Weight / Volume</label>
                  <input
                    type="text"
                    value={productForm.weight}
                    onChange={(e) => setProductForm({ ...productForm, weight: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">Skin Type</label>
                  <input
                    type="text"
                    value={productForm.skinType}
                    onChange={(e) => setProductForm({ ...productForm, skinType: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#a8a29e] mb-1">Short Description</label>
                <input
                  type="text"
                  value={productForm.shortDescription}
                  onChange={(e) =>
                    setProductForm({ ...productForm, shortDescription: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                />
              </div>

              <div>
                <label className="block text-[#a8a29e] mb-1">Full Botanical Description</label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                />
              </div>

              <div>
                <label className="block text-[#a8a29e] mb-1">
                  Ingredients (comma separated)
                </label>
                <input
                  type="text"
                  value={productForm.ingredients}
                  onChange={(e) => setProductForm({ ...productForm, ingredients: e.target.value })}
                  placeholder="Kashmiri Saffron, Sandalwood, Shea Butter"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                />
              </div>

              {/* Multiple Images Manager */}
              <div className="p-3.5 rounded-xl bg-[#16161c] border border-white/10 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[#e5c98b] font-medium">
                    Product Images ({productForm.images.length})
                  </span>
                  <label className="px-3 py-1.5 rounded-lg border border-[#d4af37]/40 text-[#e5c98b] hover:bg-[#d4af37]/10 cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImages ? 'Uploading...' : 'Upload Multi-Images'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste image URL (e.g. /images/miracle-oil.jpg)"
                    className="flex-1 rounded-lg bg-[#111115] border border-white/15 px-3 py-1.5 text-[#f5f0e6]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newImageUrl.trim()) return;
                      setProductForm((prev) => ({
                        ...prev,
                        images: [...prev.images, newImageUrl.trim()],
                      }));
                      setNewImageUrl('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-[#f5f0e6]"
                  >
                    Add URL
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {productForm.images.map((url, idx) => (
                    <div key={`${url}-${idx}`} className="relative group w-16 h-16">
                      <img
                        src={url}
                        alt=""
                        className="w-16 h-16 rounded-lg object-cover border border-white/15"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setProductForm((prev) => ({
                            ...prev,
                            images: prev.images.filter((_, i) => i !== idx),
                          }))
                        }
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center text-[10px]"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-5">
                <label className="inline-flex items-center gap-2 text-[#f5f0e6]">
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                  />
                  Featured on Home
                </label>
                <label className="inline-flex items-center gap-2 text-[#f5f0e6]">
                  <input
                    type="checkbox"
                    checked={productForm.bestseller}
                    onChange={(e) =>
                      setProductForm({ ...productForm, bestseller: e.target.checked })
                    }
                  />
                  Bestseller
                </label>
              </div>

              <button type="submit" className="w-full py-3 rounded-xl gold-btn text-sm">
                {editingProductId ? 'Save Product Changes' : 'Publish Product to Store'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MANAGE ORDER & RETURN MODAL */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setEditingOrder(null)}
          />
          <div className="relative z-10 w-full max-w-xl rounded-2xl bg-[#111115] border border-[#d4af37]/35 p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="font-serif-luxury text-2xl text-[#f5f0e6]">
                  Manage Order {editingOrder.id}
                </h3>
                <p className="text-xs text-[#a8a29e]">
                  {editingOrder.customerName} • {editingOrder.customerPhone} •{' '}
                  {editingOrder.totalDisplay}
                </p>
              </div>
              <button
                onClick={() => setEditingOrder(null)}
                className="text-[#a8a29e] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* India Delivery Partner 1-Click Booking */}
            {editingOrder.shippingAddress?.country?.trim().toLowerCase() === 'india' && (
              <div className="p-3.5 rounded-xl bg-[#161510] border border-[#d4af37]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <p className="text-[#e5c98b] font-semibold">
                    India Delivery Partner ({shippingPartner === 'manual' ? 'Add Shiprocket / Delhivery keys in .env' : shippingPartner.toUpperCase()})
                  </p>
                  <p className="text-[#a8a29e] mt-0.5">
                    Auto-create courier shipment, assign AWB tracking &amp; mark Shipped.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={bookingShipment || Boolean(editingOrder.trackingNumber)}
                  onClick={handleBookIndiaShipment}
                  className="px-3.5 py-2 rounded-xl gold-btn text-xs shrink-0"
                >
                  {bookingShipment
                    ? 'Booking...'
                    : editingOrder.trackingNumber
                    ? 'AWB Assigned'
                    : 'Book India Courier'}
                </button>
              </div>
            )}

            {/* Order Status Form */}
            <form onSubmit={handleSaveOrderStatus} className="space-y-3 text-xs">
              <h4 className="text-[#e5c98b] font-semibold uppercase tracking-wider">
                Fulfillment &amp; Tracking
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a8a29e] mb-1">Order Status</label>
                  <select
                    value={orderStatusForm.orderStatus}
                    onChange={(e) =>
                      setOrderStatusForm({ ...orderStatusForm, orderStatus: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  >
                    {['Placed', 'Confirmed', 'Crafted & Packed', 'Shipped', 'Delivered', 'Cancelled'].map(
                      (s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">Courier Partner</label>
                  <input
                    type="text"
                    value={orderStatusForm.courier}
                    onChange={(e) =>
                      setOrderStatusForm({ ...orderStatusForm, courier: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a8a29e] mb-1">Tracking Number</label>
                  <input
                    type="text"
                    value={orderStatusForm.trackingNumber}
                    onChange={(e) =>
                      setOrderStatusForm({ ...orderStatusForm, trackingNumber: e.target.value })
                    }
                    placeholder="DHL / BlueDart AWB"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">Timeline Note</label>
                  <input
                    type="text"
                    value={orderStatusForm.note}
                    onChange={(e) =>
                      setOrderStatusForm({ ...orderStatusForm, note: e.target.value })
                    }
                    placeholder="Dispatched from Mumbai atelier"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                  />
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl gold-btn text-xs">
                Update Order Status
              </button>
            </form>

            {/* Return Management Form (if customer requested return) */}
            {editingOrder.returnRequest && (
              <form
                onSubmit={handleSaveReturnStatus}
                className="pt-4 border-t border-white/10 space-y-3 text-xs"
              >
                <h4 className="text-amber-300 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" /> Return Request{' '}
                  {editingOrder.returnRequest.id}
                </h4>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1">
                  <p className="text-[#f5f0e6]">
                    <strong>{editingOrder.returnRequest.resolutionType}:</strong>{' '}
                    {editingOrder.returnRequest.reason}
                  </p>
                  {editingOrder.returnRequest.notes && (
                    <p className="text-[#a8a29e]">{editingOrder.returnRequest.notes}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#a8a29e] mb-1">Return Status</label>
                    <select
                      value={returnStatusForm.status}
                      onChange={(e) =>
                        setReturnStatusForm({ ...returnStatusForm, status: e.target.value })
                      }
                      className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                    >
                      {[
                        'Requested',
                        'Approved',
                        'Pickup Scheduled',
                        'Refunded',
                        'Completed',
                        'Rejected',
                      ].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[#a8a29e] mb-1">Admin Response Note</label>
                    <input
                      type="text"
                      value={returnStatusForm.adminNote}
                      onChange={(e) =>
                        setReturnStatusForm({ ...returnStatusForm, adminNote: e.target.value })
                      }
                      placeholder="Refund initiated / pickup scheduled"
                      className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3 py-2 text-[#f5f0e6]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-400 text-[#09090b] font-semibold text-xs hover:bg-amber-300"
                >
                  Save Return Resolution
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  Menu,
  X,
  ShieldCheck,
  Search,
  LogOut,
  Package,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { itemCount, setDrawerOpen } = useCart();
  const { user, isAuthenticated, setAuthModalOpen, logoutUser } = useAuth();
  const { categories } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors ${
      isActive ? 'text-[#d4af37] font-medium' : 'text-[#e7e2d8]/80 hover:text-[#d4af37]'
    }`;

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#09090b]/90 border-b border-[#d4af37]/20">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-[#14110b] via-[#1f190d] to-[#14110b] border-b border-[#d4af37]/15 px-4 py-1.5 text-center text-[11px] sm:text-xs tracking-wider text-[#e5c98b]">
        <span>✨ Elevate your daily rituals with Nature&apos;s Finest</span>
        <span className="hidden sm:inline"> • Free India Shipping ₹999+ • Worldwide DHL Express • Code: </span>
        <span className="hidden sm:inline font-semibold text-[#f3e2b3]">ARCAGOLD15</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20 gap-3">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-[#e7e2d8] hover:bg-white/5"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Brand Title */}
          <Link to="/" className="flex items-center group shrink-0">
            <div className="leading-none">
              <span className="font-serif-luxury text-xl sm:text-2xl font-semibold tracking-[0.12em] gold-gradient-text block">
                ELIXIR ARCA
              </span>
              <span className="text-[9px] sm:text-[10px] tracking-[0.26em] uppercase text-[#a8a29e] block mt-0.5">
                BOTANICAL RITUALS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <div className="relative group">
              <NavLink to="/shop" className={navLinkClass}>
                Shop All
              </NavLink>
              <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 absolute left-0 top-full pt-3 w-64">
                <div className="rounded-xl bg-[#121216] border border-[#d4af37]/25 shadow-2xl p-2 space-y-1">
                  <Link
                    to="/shop"
                    className="block px-3 py-2 rounded-lg text-xs text-[#f5f0e6] hover:bg-[#d4af37]/10 hover:text-[#d4af37]"
                  >
                    All Botanical Rituals
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/shop?category=${cat.id}`}
                      className="block px-3 py-2 rounded-lg text-xs text-[#a8a29e] hover:bg-[#d4af37]/10 hover:text-[#d4af37]"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <NavLink to="/orders" className={navLinkClass}>
              Orders &amp; Returns
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" /> Admin
              </span>
            </NavLink>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search Toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 rounded-full text-[#e7e2d8]/80 hover:text-[#d4af37] hover:bg-white/5 transition"
              aria-label="Search Products"
            >
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Currency Badge (INR Only) */}
            <div className="hidden md:flex items-center bg-[#141418] border border-[#d4af37]/25 rounded-full px-3 py-1 text-xs font-medium text-[#e5c98b]">
              ₹ INR
            </div>

            {/* User Login / Account */}
            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-1.5 bg-[#141418] border border-[#d4af37]/25 rounded-full pl-3 pr-1.5 py-1">
                <Link
                  to="/orders"
                  className="text-xs text-[#f5f0e6] hover:text-[#d4af37] truncate max-w-[110px]"
                  title={`${user.name} (${user.phone})`}
                >
                  {user.name?.split(' ')[0] || user.phone}
                </Link>
                <button
                  onClick={logoutUser}
                  className="p-1 rounded-full text-[#a8a29e] hover:text-rose-400 hover:bg-white/5"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-[#d4af37]/35 text-[#e5c98b] hover:bg-[#d4af37]/10 transition"
              >
                <User className="w-3.5 h-3.5" />
                <span>OTP Login</span>
              </button>
            )}

            {/* Cart Button */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full gold-btn text-xs"
              aria-label="Open Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              {itemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#09090b] text-[#e5c98b] text-[10px] font-bold">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <form onSubmit={handleSearchSubmit} className="pb-3 pt-1">
            <div className="relative max-w-xl mx-auto">
              <Search className="w-4 h-4 text-[#d4af37] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Sandalwood, Saffron, Miracle Oil, Lavender..."
                autoFocus
                className="w-full bg-[#141418] border border-[#d4af37]/30 rounded-full pl-10 pr-24 py-2 text-sm text-[#f5f0e6] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#d4af37]"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1 rounded-full gold-btn text-xs"
              >
                Search
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0e0e12] border-t border-[#d4af37]/20 px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2">
            <Link to="/" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-[#f5f0e6]">
              Home
            </Link>
            <Link to="/shop" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-[#f5f0e6]">
              Shop All Rituals
            </Link>
            <div className="pl-3 space-y-1.5 border-l border-[#d4af37]/25">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  to={`/shop?category=${c.id}`}
                  onClick={() => setMobileOpen(false)}
                  className="block py-1 text-xs text-[#a8a29e] hover:text-[#d4af37]"
                >
                  {c.name}
                </Link>
              ))}
            </div>
            <Link to="/orders" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-[#f5f0e6] flex items-center gap-2">
              <Package className="w-4 h-4 text-[#d4af37]" /> Orders &amp; Returns
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-[#f5f0e6]">
              Contact Us
            </Link>
            <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-2 text-sm text-[#e5c98b] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Admin Portal
            </Link>
          </div>
          <div className="pt-2 border-t border-white/10">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <span className="text-xs text-[#a8a29e]">
                  Signed in as <strong className="text-[#f5f0e6]">{user.phone}</strong>
                </span>
                <button
                  onClick={() => {
                    logoutUser();
                    setMobileOpen(false);
                  }}
                  className="text-xs text-rose-400"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full py-2.5 rounded-xl gold-btn text-sm"
              >
                Login with Phone &amp; OTP
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

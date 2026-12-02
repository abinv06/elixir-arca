import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import ContactPage from './pages/ContactPage';
import AdminPage from './pages/AdminPage';

function ToastBanner() {
  const { toast, clearToast } = useStore();
  if (!toast) return null;

  const colors =
    toast.type === 'error'
      ? 'bg-rose-950/95 border-rose-500/50 text-rose-100'
      : toast.type === 'info'
      ? 'bg-[#1a1812]/95 border-[#d4af37]/50 text-[#f3e2b3]'
      : 'bg-[#141612]/95 border-[#d4af37]/60 text-[#f5f0e6]';

  return (
    <div className="fixed bottom-5 right-5 z-[60] max-w-sm">
      <div
        onClick={clearToast}
        className={`px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md text-xs sm:text-sm cursor-pointer ${colors}`}
      >
        {toast.message}
      </div>
    </div>
  );
}

function AppShell() {
  const { currencies } = useStore();

  return (
    <CurrencyProvider currenciesList={currencies}>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-[#09090b] text-[#f5f0e6]">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/orders" element={<OrdersPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                </Routes>
              </main>
              <Footer />
              <CartDrawer />
              <AuthModal />
              <ToastBanner />
            </div>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </CurrencyProvider>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}

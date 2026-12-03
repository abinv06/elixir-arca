import React, { Suspense, lazy } from 'react';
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

const ShopPage = lazy(() => import('./pages/ShopPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const PolicyPage = lazy(() => import('./pages/PolicyPage'));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#09090b]">
      <div className="w-8 h-8 rounded-full border-2 border-[#d4af37]/30 border-t-[#d4af37] animate-spin" />
    </div>
  );
}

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
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/shop" element={<ShopPage />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/orders" element={<OrdersPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/return-policy" element={<PolicyPage type="return" />} />
                    <Route path="/privacy-policy" element={<PolicyPage type="privacy" />} />
                    <Route path="/disclaimer" element={<PolicyPage type="disclaimer" />} />
                    <Route path="/admin" element={<AdminPage />} />
                  </Routes>
                </Suspense>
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

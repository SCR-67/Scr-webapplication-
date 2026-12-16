import React, { useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { NotificationProvider } from './context/NotificationContext';
import { SoundProvider } from './context/SoundContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { CinematicIntro } from './components/brand/CinematicIntro';
import { Navbar } from './components/layout/Navbar';
import { CartDrawer } from './components/layout/CartDrawer';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { OffersPage } from './pages/OffersPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { GamingZonePage } from './pages/GamingZonePage';
import { AuthPage } from './pages/AuthPage';
import { AccountPage } from './pages/AccountPage';
import { WishlistPage } from './pages/WishlistPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AboutPage, FAQPage, PrivacyPage, SupportPage, TermsPage } from './pages/InfoPages';
import { NotFoundPage } from './pages/NotFoundPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  // Always true on fresh page load or reload — never persisted to localStorage/sessionStorage!
  const [showIntro, setShowIntro] = useState(true);

  return (
    <NotificationProvider>
      <SoundProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <BrowserRouter>
                <ScrollToTop />
                {showIntro && <CinematicIntro onComplete={() => setShowIntro(false)} />}

                <div className="min-h-screen flex flex-col bg-obsidian-950 text-silver-100">
                  <Navbar />
                  <CartDrawer />

                  <main className="flex-1">
                    <Routes>
                      <Route path="/" element={<HomePage onReplayIntro={() => setShowIntro(true)} />} />
                      <Route path="/category/:slug" element={<CategoryPage />} />
                      <Route path="/shop" element={<ShopPage />} />
                      <Route path="/product/:id" element={<ProductDetailPage />} />
                      <Route path="/offers" element={<OffersPage />} />
                      <Route path="/cart" element={<CartPage />} />
                      <Route path="/checkout" element={<CheckoutPage />} />
                      <Route path="/track-order" element={<OrderTrackingPage />} />
                      <Route path="/gaming" element={<GamingZonePage />} />
                      <Route path="/auth" element={<AuthPage />} />
                      <Route path="/account" element={<AccountPage />} />
                      <Route path="/wishlist" element={<WishlistPage />} />
                      <Route path="/admin" element={<AdminDashboardPage />} />
                      <Route path="/about" element={<AboutPage />} />
                      <Route path="/support" element={<SupportPage />} />
                      <Route path="/faq" element={<FAQPage />} />
                      <Route path="/privacy" element={<PrivacyPage />} />
                      <Route path="/terms" element={<TermsPage />} />
                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                  </main>

                  <Footer />
                </div>
              </BrowserRouter>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </SoundProvider>
    </NotificationProvider>
  );
};

export default App;

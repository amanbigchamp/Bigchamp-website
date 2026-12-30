import React, { useState, useEffect } from 'react';
import QuantumHeader from './components/QuantumHeader';
import QuantumHero from './components/QuantumHero';
import CategoryCarousel from './components/CategoryCarousel';
import ScrollExpandShowcase from './components/ScrollExpandShowcase';
import HotspotShowcase from './components/HotspotShowcase';
import BundleBuilder from './components/BundleBuilder';
import ScrollStackHorizontal from './components/ScrollStackHorizontal';
import FeaturedProductShowcase from './components/FeaturedProductShowcase';
import OfferAndComparison from './components/OfferAndComparison';
import FaqTestimonialsFooter from './components/FaqTestimonialsFooter';
import CartDrawer from './components/CartDrawer';
import FlyToCartLayer from './components/FlyToCartLayer';
import AuthModal from './components/AuthModal';
import { Footer } from './components/Footer';
import ShopPage from './pages/ShopPage';
import CollectionsPage from './pages/CollectionsPage';
import BundlesPage from './pages/BundlesPage';
import StaysPage from './pages/StaysPage';
import FaqsPage from './pages/FaqsPage';
import AboutPage from './pages/AboutPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import MembershipPage from './pages/MembershipPage';
import CookieDrawPage from './pages/CookieDrawPage';
import WalletPage from './pages/WalletPage';
import ProfilePage from './pages/ProfilePage';
import ProductDetailPage from './pages/ProductDetailPage';
import {
  authApi,
  cookeyApi,
  walletApi,
  clearAuthTokens,
  getAccessToken,
  getStoredUser,
} from './services/apiClient';

export default function App() {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [vipActive, setVipActive] = useState(false);
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname || '/');
  const [flights, setFlights] = useState([]);
  const [pendingFlights, setPendingFlights] = useState(0);
  const [cartImpactKey, setCartImpactKey] = useState(0);
  const [user, setUser] = useState(() => getStoredUser());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cookeyLive, setCookeyLive] = useState(false);
  const [walletBalancePaise, setWalletBalancePaise] = useState(0);

  const refreshWallet = () => {
    if (!getAccessToken()) {
      setWalletBalancePaise(0);
      return;
    }
    walletApi
      .getSummary()
      .then((res) => setWalletBalancePaise(res?.wallet?.balance_paise ?? 0))
      .catch(() => {});
  };

  useEffect(() => {
    const onPopState = () => setCurrentPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    cookeyApi
      .getActive()
      .then((ctx) => setCookeyLive(Boolean(ctx?.is_live && ctx?.round?.is_live)))
      .catch(() => setCookeyLive(false));
    if (user) {
      refreshWallet();
    } else {
      setWalletBalancePaise(0);
    }
  }, [user]);

  useEffect(() => {
    if (getAccessToken()) {
      authApi
        .getMe()
        .then((me) => {
          if (me) {
            setUser(me);
            if (me.has_membership || me.membership_status === 'ACTIVE') {
              setVipActive(true);
            }
          }
        })
        .catch(() => {
          clearAuthTokens();
          setUser(null);
        });
    }
  }, []);

  const isMemberActive = Boolean(
    user && (vipActive || user.has_membership || user.membership_status === 'ACTIVE')
  );

  const handleLogout = () => {
    authApi.logout();
    clearAuthTokens();
    setUser(null);
    setVipActive(false);
  };

  const clearCart = () => setCart([]);

  const navigate = (path) => {
    if (path !== currentPath) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const triggerFlyToCart = (sourceEl) => {
    const cartBtn = document.getElementById('header-cart-btn');
    if (!cartBtn) return false;
    const endRect = cartBtn.getBoundingClientRect();
    const endX = endRect.left + endRect.width / 2;
    const endY = endRect.top + endRect.height / 2;

    let startX = window.innerWidth / 2;
    let startY = window.innerHeight / 2;
    if (sourceEl && typeof sourceEl.getBoundingClientRect === 'function') {
      const startRect = sourceEl.getBoundingClientRect();
      startX = startRect.left + startRect.width / 2;
      startY = startRect.top + startRect.height / 2;
    }

    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setPendingFlights((c) => c + 1);
    setFlights((prev) => [...prev, { id, startX, startY, endX, endY }]);
    return true;
  };

  const handleFlightLand = (flightId) => {
    setFlights((prev) => prev.filter((f) => f.id !== flightId));
    setPendingFlights((c) => Math.max(0, c - 1));
    setCartImpactKey((k) => k + 1);
  };

  const addToCart = (item, sourceEl) => {
    triggerFlyToCart(sourceEl);
    setCart((prev) => {
      const existing = prev.find((p) => p.id === item.id);
      if (existing) {
        return prev.map((p) =>
          p.id === item.id ? { ...p, qty: p.qty + (item.qty || 1) } : p
        );
      }
      return [...prev, { ...item, qty: item.qty || 1 }];
    });
  };

  const addBundle = (bundleItems) => {
    bundleItems.forEach((b) => {
      const discounted = bundleItems.length >= 3 ? Math.round(b.price * 0.85) : b.price;
      setCart((prev) => {
        const existing = prev.find((p) => p.id === b.id);
        if (existing) {
          return prev.map((p) => (p.id === b.id ? { ...p, qty: p.qty + 1 } : p));
        }
        return [...prev, { ...b, price: discounted, qty: 1 }];
      });
    });
    setCartOpen(true);
  };

  const updateQty = (id, nextQty, sourceEl) => {
    const existing = cart.find((p) => p.id === id);
    if (existing && nextQty > existing.qty && sourceEl) {
      triggerFlyToCart(sourceEl);
    }
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((p) => p.id !== id));
    } else {
      setCart((prev) => prev.map((p) => (p.id === id ? { ...p, qty: nextQty } : p)));
    }
  };

  const removeItem = (id) => {
    setCart((prev) => prev.filter((p) => p.id !== id));
  };

  const cartCount = cart.reduce((sum, it) => sum + it.qty, 0);
  const displayedCartCount = Math.max(0, cartCount - pendingFlights);

  return (
    <div className="min-h-screen bg-white text-[#1a1a21]">
      <QuantumHeader
        cartCount={displayedCartCount}
        cartImpactKey={cartImpactKey}
        onOpenCart={() => setCartOpen(true)}
        vipActive={isMemberActive}
        onToggleVip={() => setVipActive((v) => !v)}
        currentPath={currentPath}
        onNavigate={navigate}
        user={user}
        walletBalancePaise={walletBalancePaise}
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
        showCookieDraw={Boolean(cookeyLive && isMemberActive)}
      />

      {currentPath === '/shop' ? (
        <>
          <ShopPage
            onAddToCart={addToCart}
            onUpdateQty={updateQty}
            cart={cart}
            vipActive={isMemberActive}
            onNavigate={navigate}
          />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath.startsWith('/product/') ? (
        <>
          <ProductDetailPage
            productIdOrSlug={decodeURIComponent(currentPath.replace('/product/', '').split('/')[0])}
            onAddToCart={addToCart}
            onNavigate={navigate}
            vipActive={isMemberActive}
          />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/collections' ? (
        <>
          <CollectionsPage onAddToCart={addToCart} vipActive={isMemberActive} onNavigate={navigate} />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/bundles' ? (
        <>
          <BundlesPage onAddBundle={addBundle} onNavigate={navigate} />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/stays' ? (
        <>
          <StaysPage
            onAddToCart={addToCart}
            onUpdateQty={updateQty}
            cart={cart}
            vipActive={isMemberActive}
            onNavigate={navigate}
          />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/faqs' ? (
        <>
          <FaqsPage onNavigate={navigate} />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/about' ? (
        <>
          <AboutPage onNavigate={navigate} />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/checkout' ? (
        <>
          <CheckoutPage
            items={cart}
            user={user}
            vipActive={isMemberActive}
            onClearCart={clearCart}
            onOpenAuth={() => setAuthModalOpen(true)}
            onNavigate={navigate}
          />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/orders' ? (
        <>
          <OrdersPage
            user={user}
            onOpenAuth={() => setAuthModalOpen(true)}
            onNavigate={navigate}
          />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/membership' ? (
        <>
          <MembershipPage
            user={user}
            onOpenAuth={() => setAuthModalOpen(true)}
            onMembershipActivated={() => setVipActive(true)}
            onNavigate={navigate}
          />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/cookie-draw' ? (
        <>
          <CookieDrawPage
            user={user}
            onOpenAuth={() => setAuthModalOpen(true)}
            onNavigate={navigate}
          />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/wallet' ? (
        <>
          <WalletPage
            user={user}
            onOpenAuth={() => setAuthModalOpen(true)}
            onWalletRefresh={(bal) => setWalletBalancePaise(bal)}
            onNavigate={navigate}
          />
          <Footer onNavigate={navigate} />
        </>
      ) : currentPath === '/profile' ? (
        <>
          <ProfilePage
            user={user}
            walletBalancePaise={walletBalancePaise}
            isMemberActive={isMemberActive}
            onUserUpdated={(u) => setUser(u)}
            onOpenAuth={() => setAuthModalOpen(true)}
            onNavigate={navigate}
          />
          <Footer onNavigate={navigate} />
        </>
      ) : (
        <main>
          <QuantumHero />
          <CategoryCarousel />
          <ScrollExpandShowcase />
          <HotspotShowcase />
          <BundleBuilder onAddBundle={addBundle} />
          <ScrollStackHorizontal />
          <FeaturedProductShowcase onAddToCart={addToCart} vipActive={isMemberActive} />
          <OfferAndComparison />
          <FaqTestimonialsFooter />
        </main>
      )}

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={updateQty}
        onRemove={removeItem}
        vipActive={isMemberActive}
        onToggleVip={() => {
          setCartOpen(false);
          navigate('/membership');
        }}
        onCheckout={() => navigate('/checkout')}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        user={user}
        onAuthSuccess={(u) => {
          setUser(u);
          if (u?.has_membership || u?.membership_status === 'ACTIVE') {
            setVipActive(true);
          }
        }}
        onLogout={handleLogout}
        onNavigate={navigate}
      />

      <FlyToCartLayer flights={flights} onLand={handleFlightLand} />
    </div>
  );
}

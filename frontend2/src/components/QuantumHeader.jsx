import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  User,
  ShoppingBag,
  X,
  Sparkles,
  Menu,
  Wallet,
  Package,
  LogOut,
  Cookie,
  ChevronDown,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Shop', path: '/shop' },
  { label: 'Bundles', path: '/bundles' },
  { label: 'Stay & Medical', path: '/stays' },
  { label: 'FAQs', path: '/faqs' },
];

export default function QuantumHeader({
  cartCount,
  cartImpactKey = 0,
  onOpenCart,
  onToggleVip,
  vipActive,
  currentPath = '/',
  onNavigate,
  user,
  walletBalancePaise = 0,
  onOpenAuth,
  onLogout,
  showCookieDraw = false,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    if (mobileMenuOpen) {
      html.style.overflow = 'hidden';
      body.style.overflow = 'hidden';
      body.style.overscrollBehavior = 'none';
    } else {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.overscrollBehavior = '';
    }
    return () => {
      html.style.overflow = '';
      body.style.overflow = '';
      body.style.overscrollBehavior = '';
    };
  }, [mobileMenuOpen]);

  const handleNav = (e, path) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    if (onNavigate) onNavigate(path);
  };

  const walletRupees = Math.floor((walletBalancePaise || 0) / 100).toLocaleString('en-IN');

  return (
    <>
      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center -ml-1.5 hover:opacity-60 transition"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Left Navigation */}
          <nav className="hidden lg:flex items-center gap-7 text-[12px] font-semibold tracking-[0.06em] uppercase text-[#1a1a21]">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleNav(e, item.path)}
                  className={`relative py-1 transition ${
                    isActive
                      ? 'text-[#1a1a21] after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[#1a1a21]'
                      : 'hover:opacity-60'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Centered Combined Brand Wordmark Logo */}
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            aria-label="Bigchamp home"
            className="inline-flex items-center group select-none lg:absolute lg:left-1/2 lg:-translate-x-1/2"
          >
            <img
              src="/images/bigchamp-wordmark.png"
              alt="Bigchamp"
              className="h-7 sm:h-10 w-auto shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(24,56,78,0.12)] group-hover:scale-105 transition-transform"
            />
          </a>

          {/* Right Action Icons */}
          <div className="flex items-center gap-0.5 sm:gap-4 ml-auto">
            <button
              onClick={() => onNavigate && onNavigate('/membership')}
              className={`inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-full border transition shrink-0 ${
                vipActive
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'border-gray-200 hover:border-[#1a1a21] text-[#1a1a21]'
              }`}
            >
              <Sparkles className="w-3 sm:w-3.5 h-3 sm:h-3.5 shrink-0" />
              <span>{vipActive ? 'Member' : 'Membership'}</span>
            </button>
            {user && (
              <button
                onClick={() => onNavigate && onNavigate('/wallet')}
                aria-label="Wallet"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>₹{walletRupees}</span>
              </button>
            )}

            <a
              href="/shop"
              onClick={(e) => handleNav(e, '/shop')}
              aria-label="Search"
              className="min-w-[34px] sm:min-w-[40px] min-h-[44px] flex items-center justify-center hover:opacity-60 transition"
            >
              <Search className="w-5 h-5" strokeWidth={1.75} />
            </a>

            <div className="relative" ref={profileRef}>
              <button
                onClick={() => {
                  if (user) {
                    setProfileMenuOpen((v) => !v);
                  } else if (onOpenAuth) {
                    onOpenAuth();
                  }
                }}
                aria-label="Account"
                className="inline-flex items-center justify-center gap-1.5 min-w-[34px] sm:min-w-[40px] min-h-[44px] px-1 hover:opacity-80 transition"
              >
                {user ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1a1a21] text-white text-[11px] font-semibold">
                    <User className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline max-w-[80px] truncate">
                      {(user.name || user.full_name || 'Account').split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3 h-3 opacity-80" />
                  </span>
                ) : (
                  <User className="w-5 h-5" strokeWidth={1.75} />
                )}
              </button>

              {user && profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-gray-200 shadow-2xl py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-gray-100">
                    <p className="text-xs font-bold text-[#1a1a21] truncate">
                      {user.full_name || user.name || 'Bigchamp Member'}
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {user.email || user.mobile}
                    </p>
                  </div>

                  <button
                    onClick={(e) => handleNav(e, '/profile')}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#1a1a21] hover:bg-gray-50 flex items-center gap-2.5"
                  >
                    <User className="w-4 h-4 text-gray-500" /> Profile
                  </button>
                  <button
                    onClick={(e) => handleNav(e, '/orders')}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#1a1a21] hover:bg-gray-50 flex items-center gap-2.5"
                  >
                    <Package className="w-4 h-4 text-gray-500" /> Orders
                  </button>
                  <button
                    onClick={(e) => handleNav(e, '/wallet')}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#1a1a21] hover:bg-gray-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2.5">
                      <Wallet className="w-4 h-4 text-emerald-600" /> Wallet
                    </span>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      ₹{walletRupees}
                    </span>
                  </button>
                  <button
                    onClick={(e) => handleNav(e, '/membership')}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#1a1a21] hover:bg-gray-50 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-amber-600" /> Membership
                    </span>
                    {vipActive && (
                      <span className="text-[10px] font-bold text-emerald-700">Active</span>
                    )}
                  </button>
                  {showCookieDraw && (
                    <button
                      onClick={(e) => handleNav(e, '/cookie-draw')}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold text-[#1a1a21] hover:bg-gray-50 flex items-center gap-2.5"
                    >
                      <Cookie className="w-4 h-4 text-amber-500" /> Cookie Draw
                    </button>
                  )}

                  <div className="border-t border-gray-100 mt-1 pt-1">
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        if (onLogout) onLogout();
                      }}
                      className="w-full px-4 py-2.5 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2.5"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button
              id="header-cart-btn"
              onClick={onOpenCart}
              aria-label="Cart"
              className="relative p-1.5 hover:opacity-60 transition"
            >
              {cartImpactKey > 0 && (
                <span
                  key={`ring-${cartImpactKey}`}
                  className="absolute inset-0 rounded-full border-2 border-emerald-500 animate-cart-ring pointer-events-none"
                />
              )}
              <span
                key={`icon-${cartImpactKey}`}
                className={`inline-flex ${cartImpactKey > 0 ? 'animate-cart-impact' : ''}`}
              >
                <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
              </span>
              {cartCount > 0 && (
                <span
                  key={`badge-${cartCount}-${cartImpactKey}`}
                  className={`absolute -top-0.5 -right-1 w-4 h-4 rounded-full bg-[#1a1a21] text-white text-[10px] font-bold flex items-center justify-center ${
                    cartImpactKey > 0 ? 'animate-badge-pop' : ''
                  }`}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer (rendered outside <header> so backdrop-blur does not trap fixed positioning) */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-white border-t border-gray-100 px-5 py-5 flex flex-col gap-1 overflow-y-auto overscroll-contain safe-bottom"
        >
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
            Explore
          </p>
          <a
            href="/"
            onClick={(e) => handleNav(e, '/')}
            className={`text-base font-semibold py-3 px-3 rounded-xl ${
              currentPath === '/' ? 'bg-gray-100 text-[#1a1a21]' : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Overview (Home)
          </a>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.path}
              href={item.path}
              onClick={(e) => handleNav(e, item.path)}
              className={`text-base font-semibold py-3 px-3 rounded-xl ${
                currentPath === item.path
                  ? 'bg-gray-100 text-[#1a1a21]'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              {item.label}
            </a>
          ))}
          <a
            href="/about"
            onClick={(e) => handleNav(e, '/about')}
            className={`text-base font-semibold py-3 px-3 rounded-xl ${
              currentPath === '/about'
                ? 'bg-gray-100 text-[#1a1a21]'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            About us
          </a>

          <div className="border-t border-gray-100 mt-3 pt-4 flex flex-col gap-2">
            <p className="px-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">
              {user ? 'My Account & Pass' : 'Account & Pass'}
            </p>

            {user ? (
              <>
                <div className="px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-100 mb-1">
                  <p className="text-xs font-bold text-[#1a1a21] truncate">
                    {user.full_name || user.name || 'Bigchamp Member'}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate">
                    {user.email || user.mobile}
                  </p>
                </div>

                <button
                  onClick={(e) => handleNav(e, '/profile')}
                  className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-between border ${
                    currentPath === '/profile'
                      ? 'bg-gray-100 border-gray-300 text-[#1a1a21]'
                      : 'bg-white border-gray-200 text-[#1a1a21]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <User className="w-4 h-4 text-gray-500" /> My Profile
                  </span>
                  <span className="text-xs text-gray-400">→</span>
                </button>

                <button
                  onClick={(e) => handleNav(e, '/orders')}
                  className={`w-full py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-between border ${
                    currentPath === '/orders'
                      ? 'bg-gray-100 border-gray-300 text-[#1a1a21]'
                      : 'bg-white border-gray-200 text-[#1a1a21]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Package className="w-4 h-4 text-gray-500" /> My Orders
                  </span>
                  <span className="text-xs text-gray-400">→</span>
                </button>

                <button
                  onClick={(e) => handleNav(e, '/wallet')}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center justify-between"
                >
                  <span className="flex items-center gap-2.5">
                    <Wallet className="w-4 h-4" /> Wallet Balance
                  </span>
                  <span>₹{walletRupees}</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onOpenAuth) onOpenAuth();
                }}
                className="w-full py-3 px-4 rounded-xl bg-white border border-gray-300 text-[#1a1a21] text-sm font-semibold flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <User className="w-4 h-4" /> Sign In / Create Account
                </span>
                <span className="text-xs text-gray-500">→</span>
              </button>
            )}

            <button
              onClick={(e) => handleNav(e, '/membership')}
              className="w-full py-3 px-4 rounded-xl bg-[#1a1a21] text-white text-sm font-semibold flex items-center justify-between"
            >
              <span className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                {vipActive ? 'Member Active' : 'Membership Pass'}
              </span>
              <span className="text-xs text-white/70">View →</span>
            </button>

            {showCookieDraw && (
              <button
                onClick={(e) => handleNav(e, '/cookie-draw')}
                className="w-full py-3 px-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-semibold flex items-center justify-between"
              >
                <span className="flex items-center gap-2.5">
                  <Cookie className="w-4 h-4 text-amber-600" /> Cookie Draw
                </span>
                <span>LIVE →</span>
              </button>
            )}

            {user && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  if (onLogout) onLogout();
                }}
                className="w-full mt-1 py-3 px-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-sm font-semibold flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            )}
          </div>
        </div>
      )}

      {/* Left-edge vertical floating Membership & Live Cookie Draw Tabs (Tablet/Desktop) */}
      <div className="hidden sm:flex fixed left-0 top-1/2 -translate-y-1/2 z-40 flex-col gap-2">
        <button
          onClick={() => onNavigate && onNavigate('/membership')}
          className="bg-white border border-gray-200 shadow-lg rounded-r-xl px-2 py-4 text-[11px] font-bold tracking-[0.14em] uppercase text-[#1a1a21] hover:bg-[#1a1a21] hover:text-white transition"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          MEMBERSHIP
        </button>

        {showCookieDraw && (
          <button
            onClick={() => onNavigate && onNavigate('/cookie-draw')}
            className="bg-amber-500 border border-amber-400 shadow-lg rounded-r-xl px-2 py-4 text-[11px] font-bold tracking-[0.14em] uppercase text-[#1a1a21] hover:bg-amber-600 hover:text-white transition"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            COOKIE DRAW
          </button>
        )}
      </div>
    </>
  );
}

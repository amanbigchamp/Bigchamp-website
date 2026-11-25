import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  Search,
  Menu,
  X,
  CreditCard,
  ChevronDown,
  ChevronRight,
  LogOut,
  Package,
  Flame,
  Trophy,
  Shirt,
  Dumbbell,
  Target,
  Boxes,
  ArrowRight,
  Sparkles,
  Wallet,
  Gift,
} from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useWalletStore } from '../../store/walletStore';
import { useClaimStore } from '../../store/claimStore';

const getCategoryMeta = (cat = {}) => {
  const name = String(cat.name || cat.slug || '').toUpperCase();

  if (name.includes('GEAR') || name.includes('CRICKET')) {
    return {
      title: 'Sports Gear & Match Willow',
      desc: cat.description && !cat.description.toLowerCase().includes('category')
        ? cat.description
        : 'English willow bats, tournament balls & armor',
      icon: Trophy,
      badge: 'PRO',
      iconBg: 'bg-amber-400/10 border-amber-400/30 text-amber-300',
    };
  }
  if (name.includes('APPAREL') || name.includes('CLOTH') || name.includes('JERSEY') || name.includes('SHOE')) {
    return {
      title: 'Apparel & Performance Wear',
      desc: cat.description && !cat.description.toLowerCase().includes('category')
        ? cat.description
        : 'DryFit team jerseys, tracksuits & athletic spikes',
      icon: Shirt,
      badge: 'MATCH',
      iconBg: 'bg-cyan-400/10 border-cyan-400/30 text-cyan-300',
    };
  }
  if (name.includes('FITNESS') || name.includes('GYM') || name.includes('WORKOUT')) {
    return {
      title: 'Fitness & Athlete Conditioning',
      desc: cat.description && !cat.description.toLowerCase().includes('category')
        ? cat.description
        : 'Dumbbells, speed bearing ropes & eco grip mats',
      icon: Dumbbell,
      badge: 'ELITE',
      iconBg: 'bg-emerald-400/10 border-emerald-400/30 text-emerald-300',
    };
  }
  if (name.includes('EQUIP') || name.includes('BALL') || name.includes('FOOTBALL')) {
    return {
      title: 'Field Equipment & Training',
      desc: cat.description && !cat.description.toLowerCase().includes('category')
        ? cat.description
        : 'FIFA match balls, speed ladders & training kits',
      icon: Target,
      badge: 'FIELD',
      iconBg: 'bg-indigo-400/10 border-indigo-400/30 text-indigo-300',
    };
  }
  return {
    title: cat.name || cat.slug || 'Athletic Discipline',
    desc: cat.description || 'Championship-grade athletic equipment',
    icon: Boxes,
    badge: null,
    iconBg: 'bg-slate-700/20 border-slate-600/30 text-slate-300',
  };
};

export function CinematicHeader({ variant }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isLight = variant !== 'dark';
  const dropdownRef = useRef(null);
  const catMenuRef = useRef(null);

  const { user, isAuthenticated, logout } = useAuthStore();
  const { balanceRupees, fetchWallet, reset: resetWallet } = useWalletStore();
  const { hasUnclaimedReward, checkEligibilitySilently } = useClaimStore();
  const { items } = useCartStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCatExpanded, setMobileCatExpanded] = useState(false);
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const totalCartItems = items.reduce((sum, item) => sum + (item.quantity || item.qty || 1), 0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch user wallet balance & reward eligibility when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchWallet();
      checkEligibilitySilently();
    }
  }, [isAuthenticated, fetchWallet, checkEligibilitySilently]);
  useEffect(() => {
    let isMounted = true;
    api
      .get('/categories')
      .then((res) => {
        if (isMounted && Array.isArray(res.data)) {
          const activeCats = res.data.filter((c) => c.active !== false);
          setCategories(activeCats.length > 0 ? activeCats : res.data);
        }
      })
      .catch((err) => {
        console.error('Header failed to load dynamic categories:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setSearchOpen(false);
    setCatMenuOpen(false);
    setMobileCatExpanded(false);
  }, [location.pathname, location.search]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
      if (catMenuRef.current && !catMenuRef.current.contains(event.target)) {
        setCatMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/store?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 font-sans">
      {/* Sleek, Clean Master Commerce Navigation Bar */}
      <div
        className={`transition-all duration-300 border-b ${
          isLight
            ? isScrolled
              ? 'bg-white/95 backdrop-blur-2xl border-slate-200/90 shadow-sm'
              : 'bg-white/85 backdrop-blur-xl border-slate-200/60 shadow-xs'
            : isScrolled
              ? 'bg-slate-950/95 backdrop-blur-2xl border-white/10 shadow-2xl'
              : 'bg-slate-950/80 backdrop-blur-xl border-white/10 shadow-lg'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
            {/* Left: Brand Logo & Wordmark */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 focus:outline-none cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link to="/" className="flex items-center gap-3 group">
                <img
                  src={isLight ? "/assets/brand_emblem_v2.png" : "/assets/brand_emblem_light_v2.png"}
                  alt="Bigchamp Winged Crest"
                  className={`h-9 w-auto group-hover:scale-105 transition-transform shrink-0 ${
                    isLight
                      ? 'drop-shadow-[0_1px_3px_rgba(24,56,78,0.15)]'
                      : 'filter drop-shadow-[0_2px_12px_rgba(0,240,255,0.4)]'
                  }`}
                  onError={(e) => {
                    e.currentTarget.src = '/assets/brand_logo_v2.png';
                  }}
                />
                <div className="flex flex-col">
                  <span className={`font-extrabold text-xl sm:text-2xl tracking-wider font-display leading-tight italic ${
                    isLight
                      ? 'text-[#18384e]'
                      : 'text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]'
                  }`}>
                    BIGCHAMP
                  </span>
                  <span className={`text-[9px] font-mono uppercase tracking-[0.25em] -mt-0.5 hidden sm:block font-bold ${
                    isLight ? 'text-[#2f7d94]' : 'text-cyan-400'
                  }`}>
                    Sports Commerce
                  </span>
                </div>
              </Link>
            </div>

            {/* Center: Clean Store Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-1 sm:space-x-1.5">
              <Link
                to="/store"
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-colors ${
                  location.pathname === '/store' && !location.search.includes('category=')
                    ? isLight
                      ? 'text-[#2f7d94] bg-slate-100/90 font-black'
                      : 'text-cyan-400 bg-white/5'
                    : isLight
                      ? 'text-[#18384e] hover:text-[#2f7d94] hover:bg-slate-100/60'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Store
              </Link>

              {/* Dynamic Product Categories Dropdown (Fetched from Admin / Products API) */}
              <div className="relative" ref={catMenuRef}>
                <button
                  type="button"
                  onClick={() => setCatMenuOpen(!catMenuOpen)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-colors flex items-center gap-1.5 cursor-pointer ${
                    catMenuOpen || (location.pathname === '/store' && location.search.includes('category='))
                      ? isLight
                        ? 'text-[#2f7d94] bg-slate-100/90 font-black'
                        : 'text-cyan-400 bg-white/5'
                      : isLight
                        ? 'text-[#18384e] hover:text-[#2f7d94] hover:bg-slate-100/60'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>Categories</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${catMenuOpen ? 'rotate-180 text-cyan-400' : ''}`} />
                </button>

                {catMenuOpen && (
                  <div className={`absolute top-full left-0 mt-3 w-[540px] rounded-2xl border z-[100] animate-in fade-in zoom-in-95 duration-150 overflow-hidden ${isLight ? "bg-white border-slate-200 shadow-2xl" : "bg-[#060b17] border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.95)]"}`}>
                    {/* Top Bar: Clean Disciplines Title & Count */}
                    <div className={`flex items-center justify-between px-5 py-3 border-b ${isLight ? "bg-slate-50 border-slate-100 text-[#18384e]" : "bg-[#0a1022] border-white/10 text-white"}`}>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${isLight ? "bg-[#2f7d94]" : "bg-cyan-400 shadow-[0_0_10px_rgba(0,240,255,1)]"}`} />
                        <span className={`text-[11px] font-mono uppercase tracking-[0.2em] font-bold ${isLight ? "text-[#18384e]" : "text-slate-200"}`}>
                          Sports Disciplines &amp; Catalog
                        </span>
                      </div>
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${isLight ? "text-[#2f7d94] bg-[#2f7d94]/10 border-[#2f7d94]/20" : "text-cyan-400 bg-cyan-400/10 border-cyan-400/20"}`}>
                        {categories.length} Verified Disciplines
                      </span>
                    </div>

                    {/* 2-Column Responsive Category Grid */}
                    <div className={`p-4 grid grid-cols-2 gap-3 ${isLight ? "bg-white" : "bg-[#060b17]"}`}>
                      {categories.map((cat) => {
                        const catName = cat.name || cat.slug || 'Category';
                        const meta = getCategoryMeta(cat);
                        const IconComp = meta.icon;
                        const itemCount = cat.product_count;
                        return (
                          <Link
                            key={cat._id || cat.slug || catName}
                            to={`/store?category=${encodeURIComponent(catName)}`}
                            onClick={() => setCatMenuOpen(false)}
                            className={`group flex flex-col justify-between p-3.5 rounded-xl border transition-all duration-200 cursor-pointer shadow-xs hover:shadow-md ${
                              isLight
                                ? "bg-slate-50/80 hover:bg-slate-100 border-slate-200/90 hover:border-[#2f7d94]/50"
                                : "bg-[#0d1629] hover:bg-[#13203c] border-white/10 hover:border-cyan-400/50"
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-transform duration-200 group-hover:scale-110 ${meta.iconBg}`}>
                                  <IconComp className="w-4 h-4" strokeWidth={2.2} />
                                </div>
                                {meta.badge && (
                                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border tracking-widest ${
                                    isLight ? "bg-[#d97862]/10 text-[#d97862] border-[#d97862]/20" : "bg-white/5 text-cyan-300 border-white/10"
                                  }`}>
                                    {meta.badge}
                                  </span>
                                )}
                              </div>
                              <div>
                                <div className={`text-xs font-bold transition-colors uppercase tracking-wider font-display ${
                                  isLight ? "text-[#18384e] group-hover:text-[#2f7d94]" : "text-white group-hover:text-cyan-300"
                                }`}>
                                  {catName}
                                </div>
                                <div className={`text-[11px] line-clamp-2 leading-relaxed mt-1 ${isLight ? "text-slate-500" : "text-slate-300"}`}>
                                  {meta.desc}
                                </div>
                              </div>
                            </div>
                            <div className={`flex items-center justify-between mt-3 pt-2 border-t text-[11px] transition-colors ${
                              isLight ? "border-slate-200 text-slate-500 group-hover:text-[#2f7d94]" : "border-white/10 text-slate-400 group-hover:text-cyan-300"
                            }`}>
                              <span className="font-medium">
                                {typeof itemCount === 'number' && itemCount > 0
                                  ? `${itemCount} Pro Items`
                                  : 'Tournament Grade'}
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>

                    {/* Bottom Action Strip */}
                    <div className={`flex items-center justify-between px-5 py-3.5 border-t ${
                      isLight ? "bg-slate-50 border-slate-100 text-slate-600" : "bg-[#030712] border-white/10 text-slate-400"
                    }`}>
                      <div className="flex items-center gap-2 text-xs">
                        <Sparkles className={`w-4 h-4 shrink-0 ${isLight ? "text-[#d97862]" : "text-cyan-400"}`} />
                        <span>100% Match Grade &amp; Coach Tested</span>
                      </div>
                      <Link
                        to="/store"
                        onClick={() => setCatMenuOpen(false)}
                        className={`inline-flex items-center gap-1.5 text-xs font-bold transition-colors uppercase tracking-wider font-mono group ${
                          isLight ? "text-[#2f7d94] hover:text-[#18384e]" : "text-cyan-400 hover:text-cyan-300"
                        }`}
                      >
                        <span>Explore Full Store</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/dormitory"
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-colors ${
                  location.pathname === '/dormitory'
                    ? isLight
                      ? 'text-[#2f7d94] bg-slate-100/90 font-black'
                      : 'text-cyan-400 bg-white/5'
                    : isLight
                      ? 'text-[#18384e] hover:text-[#2f7d94] hover:bg-slate-100/60'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Stays
              </Link>

              <Link
                to="/physio"
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-colors ${
                  location.pathname === '/physio'
                    ? isLight
                      ? 'text-[#2f7d94] bg-slate-100/90 font-black'
                      : 'text-cyan-400 bg-white/5'
                    : isLight
                      ? 'text-[#18384e] hover:text-[#2f7d94] hover:bg-slate-100/60'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Medical
              </Link>

              <Link
                to="/offers"
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-colors ${
                  location.pathname === '/offers'
                    ? 'text-[#d97862] bg-[#d97862]/15 font-bold'
                    : isLight
                      ? 'text-[#d97862] hover:bg-[#d97862]/10'
                      : 'text-cyan-400 hover:text-cyan-300 hover:bg-cyan-400/10'
                }`}
              >
                <Flame className="w-3.5 h-3.5 animate-pulse" />
                <span>Offers</span>
              </Link>

              <Link
                to="/membership"
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-colors ${
                  location.pathname === '/membership'
                    ? isLight
                      ? 'text-[#2f7d94] bg-slate-100/90 font-black'
                      : 'text-cyan-400 bg-white/5'
                    : isLight
                      ? 'text-[#18384e] hover:text-[#2f7d94] hover:bg-slate-100/60'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Membership
              </Link>
            </nav>

            {/* Right: Essential Shopping Actions (Search, Cart, Auth) */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Expandable Search Input */}
              {searchOpen ? (
                <form
                  onSubmit={handleSearchSubmit}
                  className="relative flex items-center animate-in fade-in zoom-in-95"
                >
                  <input
                    type="text"
                    placeholder="Search gear..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    className="w-28 xs:w-36 sm:w-56 md:w-64 pl-7 pr-7 py-1.5 text-xs bg-slate-900 border border-cyan-400/60 rounded-full text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 shadow-lg"
                  />
                  <Search className="w-3.5 h-3.5 text-cyan-400 absolute left-2 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="absolute right-2 text-slate-400 hover:text-white p-0.5 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  className={`p-2 rounded-xl transition-colors cursor-pointer flex items-center justify-center ${
                    isLight
                      ? 'text-slate-700 hover:text-[#18384e] hover:bg-slate-100'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                  aria-label="Search Catalog"
                  title="Search gear"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}

              {/* Shopping Cart Button */}
              <Link
                to="/cart"
                className={`relative p-2 rounded-xl transition-colors flex items-center justify-center cursor-pointer group ${
                  isLight
                    ? 'text-[#18384e] hover:text-[#2f7d94] hover:bg-slate-100'
                    : 'text-cyan-400 hover:text-white hover:bg-white/10'
                }`}
                aria-label={`Shopping Cart, ${totalCartItems} items`}
                title="View Shopping Cart"
              >
                <ShoppingBag className="w-5 h-5 group-hover:scale-105 transition-transform" />
                {totalCartItems > 0 && (
                  <span className={`absolute -top-1 -right-1 text-[10px] font-black min-w-[19px] h-[19px] px-1 rounded-full flex items-center justify-center shadow-md leading-none ${
                    isLight
                      ? 'bg-[#d97862] text-white ring-2 ring-white'
                      : 'bg-cyan-400 text-slate-950 ring-2 ring-slate-950'
                  }`}>
                    {totalCartItems > 99 ? '99+' : totalCartItems}
                  </span>
                )}
              </Link>

              {/* Account Dropdown / Sign In & Sign Up Buttons */}
              {isAuthenticated ? (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {/* Subtle Unclaimed Reward Indicator Pill */}
                  {hasUnclaimedReward && (
                    <Link
                      to="/claim-center"
                      className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/40 transition-all font-mono font-bold text-xs animate-pulse"
                      title="Unclaimed reward available in Claim Center!"
                    >
                      <Gift className="w-3.5 h-3.5 text-amber-400" />
                      <span>Reward Ready</span>
                    </Link>
                  )}

                  {/* Customer Wallet Pill */}
                  <Link
                    to="/wallet"
                    className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 hover:text-emerald-200 border border-emerald-500/30 transition-all font-mono font-bold text-xs"
                    title="Customer Wallet Balance"
                  >
                    <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                    <span>₹{balanceRupees}</span>
                  </Link>

                  <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-1.5 p-1.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                    aria-label="User Account Menu"
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-cyan-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-md shadow-cyan-500/20">
                      {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-slate-400 hidden sm:inline transition-transform duration-200 ${userDropdownOpen ? 'rotate-180 text-cyan-400' : ''}`} />
                  </button>

                  {userDropdownOpen && (
                    <div className={`absolute right-0 mt-2 w-64 rounded-2xl border p-2 shadow-2xl z-50 text-xs animate-in fade-in zoom-in-95 ${isLight ? "bg-white border-slate-200 text-[#18384e]" : "bg-slate-950/95 backdrop-blur-2xl border-white/15 text-slate-300"}`}>
                      <div className="p-3 border-b border-white/10">
                        <div className="font-bold text-white truncate font-display">
                          {user?.full_name || 'Champion Athlete'}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {user?.email || user?.mobile}
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <Link
                            to="/wallet"
                            onClick={() => setUserDropdownOpen(false)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono text-[11px] font-bold hover:bg-emerald-500/25 transition-colors"
                          >
                            <Wallet className="w-3 h-3 text-emerald-400" />
                            <span>Wallet: ₹{balanceRupees}</span>
                          </Link>
                        </div>
                      </div>

                      <div className="py-1">
                        <Link
                          to="/claim-center"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl text-amber-300 hover:text-amber-200 hover:bg-amber-400/10 font-medium"
                        >
                          <div className="flex items-center gap-2.5">
                            <Gift className="w-4 h-4 text-amber-400" />
                            <span>Claim Center</span>
                          </div>
                          {hasUnclaimedReward ? (
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded">
                              Claim Ready
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded">
                              Rewards
                            </span>
                          )}
                        </Link>
                        <Link
                          to="/wallet"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center justify-between px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 font-medium"
                        >
                          <div className="flex items-center gap-2.5">
                            <Wallet className="w-4 h-4 text-emerald-400" />
                            <span>Digital Wallet</span>
                          </div>
                          <span className="font-mono text-emerald-300 font-bold text-[11px]">
                            ₹{balanceRupees}
                          </span>
                        </Link>
                        <Link
                          to="/orders"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 font-medium"
                        >
                          <Package className="w-4 h-4 text-cyan-400" />
                          <span>My Orders &amp; Tracking</span>
                        </Link>
                        <Link
                          to="/card"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 font-medium"
                        >
                          <CreditCard className="w-4 h-4 text-cyan-400" />
                          <span>Digital Member Pass</span>
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 font-medium"
                        >
                          <User className="w-4 h-4 text-slate-400" />
                          <span>My Account</span>
                        </Link>
                      </div>

                      <div className="pt-1 border-t border-white/10">
                        <button
                          onClick={() => {
                            resetWallet();
                            logout();
                            setUserDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-500/10 font-medium transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Link
                    to="/login"
                    className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      isLight
                        ? 'text-[#18384e] hover:bg-slate-100 border border-slate-200'
                        : 'text-slate-300 hover:text-white hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className={`px-3 sm:px-3.5 py-1.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-md hover:scale-102 active:scale-95 flex items-center gap-1 cursor-pointer ${
                      isLight
                        ? 'bg-[#d97862] hover:bg-[#c96853] text-white shadow-[#d97862]/20'
                        : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-cyan-500/20'
                    }`}
                  >
                    <Sparkles className={`w-3.5 h-3.5 hidden xs:inline ${isLight ? 'text-white' : 'text-slate-950'}`} />
                    <span>Sign Up</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className={`lg:hidden backdrop-blur-2xl border-b p-5 space-y-2 animate-in slide-in-from-top-4 duration-200 max-h-[calc(100vh-4rem)] overflow-y-auto ${isLight ? "bg-white/98 border-slate-200 text-[#18384e] shadow-xl" : "bg-slate-950/98 border-white/10 text-slate-300"}`}>
          <div className="space-y-1">
            <Link
              to="/store"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 text-sm font-bold rounded-xl transition-colors ${
                location.pathname === '/store' && !location.search.includes('category=')
                  ? 'text-cyan-400 bg-white/10'
                  : 'text-slate-200 hover:text-white hover:bg-white/5'
              }`}
            >
              Store
            </Link>

            {/* Dynamic Product Categories in Mobile Menu */}
            <div className="py-0.5">
              <button
                type="button"
                onClick={() => setMobileCatExpanded(!mobileCatExpanded)}
                className="w-full flex items-center justify-between px-3 py-2 text-sm font-bold text-slate-200 hover:text-white rounded-xl hover:bg-white/5 transition-colors"
              >
                <span>Product Categories</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileCatExpanded ? 'rotate-180 text-cyan-400' : 'text-slate-400'}`} />
              </button>
              {mobileCatExpanded && (
                <div className="pl-2 pr-2 py-2 space-y-1 mt-1 bg-white/[0.03] rounded-xl border border-white/10">
                  {categories.map((cat) => {
                    const catName = cat.name || cat.slug;
                    const meta = getCategoryMeta(cat);
                    const IconComp = meta.icon;
                    return (
                      <Link
                        key={cat._id || catName}
                        to={`/store?category=${encodeURIComponent(catName)}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between p-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/5 transition-colors group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${meta.iconBg}`}>
                            <IconComp className="w-3.5 h-3.5" strokeWidth={2} />
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold uppercase tracking-wider text-white group-hover:text-cyan-300 block truncate">
                              {catName}
                            </span>
                            <span className="text-[10px] text-slate-400 block truncate">
                              {meta.desc}
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 shrink-0" />
                      </Link>
                    );
                  })}
                  <Link
                    to="/store"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 text-center text-xs font-bold text-cyan-400 hover:text-cyan-300 py-2 pt-2.5 font-mono uppercase tracking-wider border-t border-white/5"
                  >
                    <span>View All Gear</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
            <Link
              to="/dormitory"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 text-sm font-bold rounded-xl transition-colors ${
                location.pathname === '/dormitory'
                  ? 'text-cyan-400 bg-white/10'
                  : 'text-slate-200 hover:text-white hover:bg-white/5'
              }`}
            >
              Stays
            </Link>
            <Link
              to="/physio"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 text-sm font-bold rounded-xl transition-colors ${
                location.pathname === '/physio'
                  ? 'text-cyan-400 bg-white/10'
                  : 'text-slate-200 hover:text-white hover:bg-white/5'
              }`}
            >
              Medical
            </Link>
            <Link
              to="/offers"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2.5 text-sm font-bold rounded-xl transition-colors ${
                location.pathname === '/offers'
                  ? 'text-cyan-300 bg-cyan-400/20'
                  : 'text-cyan-400 hover:text-cyan-300 hover:bg-white/5'
              }`}
            >
              <Flame className="w-4 h-4 animate-pulse" />
              <span>Offers</span>
            </Link>
            <Link
              to="/membership"
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 text-sm font-bold rounded-xl transition-colors ${
                location.pathname === '/membership'
                  ? 'text-cyan-400 bg-white/10'
                  : 'text-slate-200 hover:text-white hover:bg-white/5'
              }`}
            >
              Membership
            </Link>

            {/* Mobile Cart Quick Link */}
            <Link
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-sm font-bold transition-colors"
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-cyan-400" />
                <span>Shopping Cart</span>
              </div>
              {totalCartItems > 0 && (
                <span className="min-w-[20px] h-[20px] px-1.5 flex items-center justify-center bg-cyan-400 text-slate-950 font-black text-xs rounded-full">
                  {totalCartItems}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="pt-2 border-t border-white/10 space-y-1">
                <Link
                  to="/claim-center"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30 text-sm font-bold"
                >
                  <div className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-amber-400" />
                    <span>Claim Center</span>
                  </div>
                  {hasUnclaimedReward ? (
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded animate-pulse">
                      Claim Ready
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded">
                      Rewards
                    </span>
                  )}
                </Link>
                <Link
                  to="/wallet"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-sm font-bold font-mono"
                >
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-emerald-400" />
                    <span>My Wallet</span>
                  </div>
                  <span>₹{balanceRupees}</span>
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white"
                >
                  <Package className="w-4 h-4 text-cyan-400" />
                  <span>My Orders</span>
                </Link>
                <Link
                  to="/card"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white"
                >
                  <CreditCard className="w-4 h-4 text-cyan-400" />
                  <span>Member Pass</span>
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:text-white"
                >
                  <User className="w-4 h-4 text-cyan-400" />
                  <span>My Profile</span>
                </Link>
                <button
                  onClick={() => {
                    resetWallet();
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-rose-400 hover:bg-rose-500/10 text-sm font-semibold transition-colors mt-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="pt-3 border-t border-white/10 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-white bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold uppercase tracking-wider text-center transition-colors"
                  >
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 text-xs font-black uppercase tracking-wider shadow-lg shadow-cyan-500/20 text-center transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Sign Up</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default CinematicHeader;

import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Navigate, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  ShieldCheck,
  CreditCard,
  Tag,
  Building2,
  Image as ImageIcon,
  HelpCircle,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Bell,
  Menu,
  X,
  ExternalLink,
  Search,
  Gift,
  Cookie,
  Stethoscope,
  Globe,
  GraduationCap,
  Shield,
  Dumbbell,
  Trophy,
} from 'lucide-react';
import { useAdminAuthStore } from '../../store/adminAuthStore';

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { adminUser, isAuthenticated, clearAuth, fetchMe } = useAdminAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      fetchMe();
    }
  }, [isAuthenticated, fetchMe]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  const isPortalMode = location.pathname.startsWith('/portal');

  const portalNavSections = [
    {
      title: 'Aapki Bari Portal',
      items: [
        { label: 'All Aspirants', to: '/portal/profiles', icon: Users },
        { label: 'Army & Defense', to: '/portal/army', icon: Shield },
        { label: 'Athletes & Cricket', to: '/portal/athletes', icon: Dumbbell },
        { label: 'Students & Study', to: '/portal/students', icon: GraduationCap },
        { label: 'Supported Achievers', to: '/portal/achievers', icon: Trophy },
      ],
    },
  ];

  // Logical grouping like Shopify / Stripe / Linear
  const websiteNavSections = [
    {
      title: 'Overview',
      items: [
        { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Store & Commerce',
      items: [
        { label: 'Products', to: '/products', icon: Package },
        { label: 'Orders', to: '/orders', icon: ShoppingBag },
        { label: 'Offers & Coupons', to: '/coupons', icon: Tag },
        { label: 'Payments', to: '/payments', icon: CreditCard },
      ],
    },
    {
      title: 'Ecosystem & Members',
      items: [
        { label: 'Users', to: '/users', icon: Users },
        { label: 'Memberships', to: '/memberships', icon: ShieldCheck },
        { label: 'Cookies Draw', to: '/cookey', icon: Cookie },
        { label: 'Stay & Medical', to: '/stays-medical', icon: Stethoscope },
      ],
    },
    {
      title: 'Platform',
      items: [
        { label: 'FAQs', to: '/faqs', icon: HelpCircle },
        { label: 'Settings', to: '/settings', icon: Settings },
      ],
    },
  ];

  // Derive simple breadcrumb from pathname
  const currentPath = location.pathname.split('/').filter(Boolean)[0] || 'dashboard';
  const formatBreadcrumb = (segment) => {
    const titles = {
      dashboard: 'Dashboard',
      products: 'Products & Store',
      orders: 'Orders',
      coupons: 'Offers & Coupons',
      users: 'Users Directory',
      memberships: 'Memberships',
      payments: 'Payments & Transactions',
      faqs: 'Frequently Asked Questions',
      settings: 'Settings & Business Rules',
      kyc: 'KYC Verification',
      cookey: 'Cookies Lucky Draw',
      cookies: 'Cookies Lucky Draw',
      'lucky-draw': 'Lucky Draw',
      finance: 'Finance & Wallet',
    };
    return titles[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans antialiased">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Clean Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-white border-r border-slate-200/80 transition-all duration-200 ease-in-out lg:sticky lg:top-0 lg:h-screen flex flex-col justify-between shrink-0 shadow-xs lg:shadow-none ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'w-18' : 'w-60'}`}
      >
        <div className="flex flex-col h-full">
          {/* Header & Logo */}
          <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200/80 shrink-0">
            {!collapsed ? (
              <Link to="/dashboard" className="flex items-center gap-2 min-w-0">
                <img src="/assets/bigchamp-wordmark.png" alt="Bigchamp" className="h-7 w-auto object-contain shrink-0" />
                <span className="text-[10px] font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                  Admin
                </span>
              </Link>
            ) : (
              <Link to="/dashboard" className="mx-auto">
                <img src="/assets/bigchamp-emblem.svg" alt="BIGCHAMP" className="h-7 w-7 object-contain" />
              </Link>
            )}

            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
            {(isPortalMode ? portalNavSections : websiteNavSections).map((sec) => (
              <div key={sec.title} className="space-y-1">
                {!collapsed && (
                  <p className="px-2.5 text-[11px] font-medium uppercase tracking-wider text-slate-600 mb-1">
                    {sec.title}
                  </p>
                )}
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-slate-900 text-white font-semibold shadow-xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        } ${collapsed ? 'justify-center px-0' : ''}`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Bottom user footer */}
          <div className="p-3 border-t border-slate-200/80 shrink-0">
            <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
              {!collapsed && (
                <div className="flex items-center gap-2 overflow-hidden">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-medium text-xs shrink-0">
                    {(adminUser?.full_name || adminUser?.name || 'AD').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-medium text-slate-900 truncate">
                      {adminUser?.full_name || adminUser?.name || 'Admin'}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {adminUser?.email || 'admin@bigchamp.in'}
                    </p>
                  </div>
                </div>
              )}
              <button
                onClick={handleLogout}
                title="Sign out"
                className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-14 bg-white border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin navigation"
              className="lg:hidden p-2 -ml-1 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {/* Top-Level Mode Switcher: Website | Portal */}
              <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (isPortalMode) navigate('/dashboard');
                  }}
                  className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    !isPortalMode
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" /> Website
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPortalMode) navigate('/portal/profiles');
                  }}
                  className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isPortalMode
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" /> Portal
                </button>
              </div>

              <div className="hidden md:flex items-center gap-2 text-xs">
                <span className="text-slate-600 font-medium">
                  {isPortalMode ? 'Aapki Bari Portal' : 'Bigchamp'}
                </span>
                <span className="text-slate-400">/</span>
                <span className="font-semibold text-slate-900">
                  {isPortalMode ? 'Aspirant Profiles' : formatBreadcrumb(currentPath)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Store link */}
            <a
              href="http://localhost:4000/shop"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <span>View Storefront</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>

            <div className="h-4 w-px bg-slate-200 hidden sm:block" />

            {/* Status indicator */}
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-[11px] font-medium shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="hidden min-[380px]:inline">Operational</span>
            </span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

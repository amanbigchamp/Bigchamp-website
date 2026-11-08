import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Navigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tag,
  Users,
  ShieldCheck,
  ShoppingBag,
  CreditCard,
  Building2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Bell,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAdminAuthStore } from '../../store/adminAuthStore';

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { adminUser, isAuthenticated, clearAuth, fetchMe } = useAdminAuthStore();
  const navigate = useNavigate();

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

  // Exactly the 8 core items requested by the user:
  // 1. Dashboard
  // 2. Products & Store
  // 3. Offers & Coupons
  // 4. Users
  // 5. Membership
  // 6. Orders
  // 7. Payments
  // 8. Partners
  const navItems = [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Products & Store', to: '/products', icon: Package },
    { label: 'Offers & Coupons', to: '/coupons', icon: Tag },
    { label: 'Users', to: '/users', icon: Users },
    { label: 'Membership', to: '/memberships', icon: ShieldCheck },
    { label: 'Orders', to: '/orders', icon: ShoppingBag },
    { label: 'Payments', to: '/payments', icon: CreditCard },
    { label: 'Partners', to: '/partners', icon: Building2 },
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex font-sans antialiased">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Clean Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-[#0f172a] border-r border-slate-800 text-slate-300 transition-all duration-200 ease-in-out lg:static flex flex-col justify-between shrink-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${collapsed ? 'w-20' : 'w-64'}`}
      >
        <div className="flex flex-col h-full">
          {/* Header & Logo */}
          <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
            {!collapsed ? (
              <Link to="/dashboard" className="flex items-center gap-2.5">
                <img
                  src="/assets/logo.png"
                  alt="Bigchamp"
                  className="h-7 w-auto shrink-0"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base tracking-tight text-white">
                    Bigchamp
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Admin
                  </span>
                </div>
              </Link>
            ) : (
              <Link to="/dashboard" className="mx-auto">
                <img
                  src="/assets/logo.png"
                  alt="Bigchamp"
                  className="h-7 w-auto"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </Link>
            )}

            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Clean Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto flex-1 custom-scrollbar">
            <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {!collapsed && 'Main Menu'}
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-amber-500/10 text-amber-400 border-l-2 border-amber-400 font-semibold'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    } ${collapsed ? 'justify-center px-0' : ''}`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>

          {/* Footer with Sign Out */}
          <div className="p-3 border-t border-slate-800 shrink-0">
            <button
              onClick={handleLogout}
              title={collapsed ? 'Logout' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer ${
                collapsed ? 'justify-center px-0' : ''
              }`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Navigation Bar */}
        <header className="h-16 bg-[#0f172a] border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="text-sm font-medium text-slate-300">Admin Control Panel</span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Live
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Live Storefront Link */}
            <a
              href="http://localhost:3000/store"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/60 text-slate-200 hover:bg-slate-800 text-xs font-medium transition-colors cursor-pointer"
            >
              <span>Visit Store</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
            </a>

            {/* Notification Bell */}
            <div className="relative p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer transition-colors">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full" />
            </div>

            {/* Admin Profile Pill */}
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-xs uppercase">
                {(adminUser?.full_name || adminUser?.name || 'AD').slice(0, 2)}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-white leading-tight">
                  {adminUser?.full_name || adminUser?.name || 'Super Admin'}
                </p>
                <p className="text-[10px] text-slate-400 font-medium">
                  {adminUser?.role || 'SUPER_ADMIN'}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

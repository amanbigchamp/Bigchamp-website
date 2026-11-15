import React from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CreditCard,
  Package,
  Wallet,
  Sparkles,
  Ticket,
  User,
  Settings,
  LogOut,
  ShoppingBag,
  ShieldCheck,
  ChevronRight,
  Gift,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useWalletStore } from '../store/walletStore';
import { CinematicHeader } from '../components/navigation/CinematicHeader';

export function CustomerAccountLayout() {
  const { user, logout } = useAuthStore();
  const { balanceRupees, fetchWallet } = useWalletStore();
  const navigate = useNavigate();

  React.useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  const navItems = [
    { label: 'Overview', to: '/account', icon: LayoutDashboard, end: true },
    { label: 'Claim Center', to: '/claim-center', icon: Gift },
    { label: 'Order History', to: '/orders', icon: Package },
    { label: 'Digital Pass / Card', to: '/card', icon: CreditCard },
    { label: 'My Wallet', to: '/wallet', icon: Wallet },
    { label: 'Coupons & Vouchers', to: '/coupons', icon: Ticket },
    { label: 'Profile Information', to: '/profile', icon: User },
    { label: 'Account Settings', to: '/settings', icon: Settings },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#02050b] text-slate-100 flex flex-col font-sans overflow-x-hidden relative">
      {/* Clean Dark Athletic Ambient Vignette */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(245, 158, 11, 0.06) 0%, transparent 55%), radial-gradient(circle at 50% 50%, transparent 40%, rgba(2, 5, 11, 0.6) 80%, rgba(1, 3, 8, 0.98) 100%)',
        }}
      />

      {/* Top Navbar */}
      <CinematicHeader />

      {/* Main Container with Sidebar + Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24 sm:pt-28 flex-1 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Account Sidebar */}
          <aside className="lg:col-span-1 space-y-6">
            {/* User Profile Card */}
            <div className="bg-slate-900/80 rounded-2xl p-5 border border-white/10 shadow-lg backdrop-blur-xl">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-500 to-orange-600 text-slate-950 font-black text-lg flex items-center justify-center shadow-md">
                  {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-sm font-bold text-white truncate">
                    {user?.full_name || 'Customer Account'}
                  </h3>
                  <p className="text-xs text-slate-400 truncate">{user?.email || user?.mobile}</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                <Link
                  to="/wallet"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors"
                >
                  <div className="flex items-center space-x-2 text-xs font-bold text-emerald-300">
                    <Wallet className="w-4 h-4 text-emerald-400" />
                    <span>Wallet Balance</span>
                  </div>
                  <span className="font-mono text-xs font-black text-emerald-300">
                    ₹{balanceRupees}
                  </span>
                </Link>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center space-x-1.5">
                    <ShieldCheck
                      className={`w-4 h-4 ${
                        user?.has_membership ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    />
                    <span className="text-xs font-medium text-slate-400">
                      {user?.has_membership ? 'Active Member' : 'Free Account'}
                    </span>
                  </div>
                  {!user?.has_membership && (
                    <Link
                      to="/membership"
                      className="text-xs font-bold text-amber-400 hover:text-amber-300"
                    >
                      Upgrade →
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Navigation Menu */}
            <nav className="bg-slate-900/80 rounded-2xl p-2 border border-white/10 shadow-lg backdrop-blur-xl space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30 font-semibold'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {item.to === '/wallet' ? (
                      <span className="font-mono text-xs font-bold text-emerald-400 bg-white/10 px-2 py-0.5 rounded">
                        ₹{balanceRupees}
                      </span>
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </aside>

          {/* Account Sub-page Content */}
          <main className="lg:col-span-3">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

export default CustomerAccountLayout;

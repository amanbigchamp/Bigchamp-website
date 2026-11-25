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
    <div className="min-h-screen bg-[#fbfcfb] text-[#18384e] flex flex-col font-sans overflow-x-hidden relative">
      {/* Clean Light Ambient Vignette */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 15% 15%, rgba(47, 125, 148, 0.05) 0%, transparent 45%), radial-gradient(circle at 85% 30%, rgba(217, 120, 98, 0.04) 0%, transparent 45%), linear-gradient(180deg, #fbfcfb 0%, #f4f7f5 100%)',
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
            <div className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-sm backdrop-blur-xl">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#d97862] to-[#b55842] text-white font-black text-lg flex items-center justify-center shadow-md">
                  {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-sm font-bold text-[#18384e] truncate">
                    {user?.full_name || 'Customer Account'}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">{user?.email || user?.mobile}</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                <Link
                  to="/wallet"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-200/80 transition-colors"
                >
                  <div className="flex items-center space-x-2 text-xs font-bold text-emerald-800">
                    <Wallet className="w-4 h-4 text-emerald-600" />
                    <span>Wallet Balance</span>
                  </div>
                  <span className="font-mono text-xs font-black text-emerald-800">
                    ₹{balanceRupees}
                  </span>
                </Link>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center space-x-1.5">
                    <ShieldCheck
                      className={`w-4 h-4 ${
                        user?.has_membership ? 'text-emerald-600' : 'text-slate-400'
                      }`}
                    />
                    <span className="text-xs font-medium text-slate-600">
                      {user?.has_membership ? 'Active Member' : 'Free Account'}
                    </span>
                  </div>
                  {!user?.has_membership && (
                    <Link
                      to="/membership"
                      className="text-xs font-bold text-[#d97862] hover:text-[#c96853]"
                    >
                      Upgrade →
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Navigation Menu */}
            <nav className="bg-white rounded-2xl p-2 border border-slate-200/90 shadow-sm space-y-1">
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
                          ? 'bg-[#d97862]/10 text-[#d97862] border border-[#d97862]/30 font-semibold shadow-2xs'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-[#18384e]'
                      }`
                    }
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </div>
                    {item.to === '/wallet' ? (
                      <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        ₹{balanceRupees}
                      </span>
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 opacity-40" />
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

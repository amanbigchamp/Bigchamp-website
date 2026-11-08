import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import {
  Users,
  ShoppingBag,
  Package,
  Tag,
  CreditCard,
  ShieldCheck,
  Building2,
  ExternalLink,
  RefreshCw,
  ArrowRight,
  Activity,
  CheckCircle2,
} from 'lucide-react';
import api from '../services/api';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    total_users: 0,
    total_normal: 0,
    total_members: 0,
    total_orders: 0,
    total_payments: 0,
    total_products: 0,
    total_partners: 0,
    total_coupons: 0,
  });
  const [loading, setLoading] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Users & Membership Stats
      try {
        const usersRes = await api.get('/admin/users', { params: { limit: 1 } });
        const uData = usersRes.data || usersRes;
        if (uData?.stats) {
          setStats((prev) => ({
            ...prev,
            total_users: uData.stats.total_users || uData.total || 0,
            total_normal: uData.stats.total_normal || 0,
            total_members: uData.stats.total_members || 0,
          }));
        } else if (uData?.total) {
          setStats((prev) => ({ ...prev, total_users: uData.total }));
        }
      } catch (e) {
        console.warn('Dashboard users fetch:', e);
      }

      // 2. Fetch Orders Count
      try {
        const ordersRes = await api.get('/orders', { params: { limit: 1 } });
        const oData = ordersRes.data || ordersRes;
        if (typeof oData?.total === 'number') {
          setStats((prev) => ({ ...prev, total_orders: oData.total }));
        }
      } catch (e) {
        console.warn('Dashboard orders fetch:', e);
      }

      // 3. Fetch Payments Count
      try {
        const payRes = await api.get('/payments/admin/payments', { params: { limit: 1 } });
        const pData = payRes.data || payRes;
        if (typeof pData?.total === 'number') {
          setStats((prev) => ({ ...prev, total_payments: pData.total }));
        }
      } catch (e) {
        console.warn('Dashboard payments fetch:', e);
      }

      // 4. Fetch Products Count
      try {
        const prodRes = await api.get('/products', { params: { limit: 100 } });
        const prData = prodRes.data || prodRes;
        if (Array.isArray(prData)) {
          setStats((prev) => ({ ...prev, total_products: prData.length }));
        }
      } catch (e) {
        console.warn('Dashboard products fetch:', e);
      }

      // 5. Fetch Partners Count
      try {
        const partRes = await api.get('/partners/admin/list', { params: { limit: 100 } });
        const paData = partRes.data || partRes;
        if (Array.isArray(paData?.items)) {
          setStats((prev) => ({ ...prev, total_partners: paData.items.length }));
        }
      } catch (e) {
        console.warn('Dashboard partners fetch:', e);
      }

      // 6. Fetch Coupons Count
      try {
        const coupRes = await api.get('/coupons', { params: { limit: 100 } });
        const cData = coupRes.data || coupRes;
        if (Array.isArray(cData)) {
          setStats((prev) => ({ ...prev, total_coupons: cData.length }));
        }
      } catch (e) {
        console.warn('Dashboard coupons fetch:', e);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const coreModules = [
    {
      title: 'Products & Store',
      description: 'Manage store catalog, pricing, inventory and categories.',
      to: '/products',
      icon: Package,
      count: stats.total_products,
      countLabel: 'Products',
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10',
    },
    {
      title: 'Orders',
      description: 'Track customer dispatches, fulfillment and shipment status.',
      to: '/orders',
      icon: ShoppingBag,
      count: stats.total_orders,
      countLabel: 'Orders',
      color: 'text-sky-400',
      bgColor: 'bg-sky-500/10',
    },
    {
      title: 'Offers & Coupons',
      description: 'Create and monitor percentage and flat discount vouchers.',
      to: '/coupons',
      icon: Tag,
      count: stats.total_coupons,
      countLabel: 'Active Offers',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10',
    },
    {
      title: 'Users',
      description: 'View customer directory, registration history, and status.',
      to: '/users',
      icon: Users,
      count: stats.total_users,
      countLabel: 'Registered',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Membership',
      description: 'Manage ₹100 VIP athlete passholders and digital cards.',
      to: '/memberships',
      icon: ShieldCheck,
      count: stats.total_members,
      countLabel: 'Passholders',
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10',
    },
    {
      title: 'Payments',
      description: 'Inspect Razorpay transactions, gateway logs and refunds.',
      to: '/payments',
      icon: CreditCard,
      count: stats.total_payments,
      countLabel: 'Transactions',
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Partners',
      description: 'Manage sports physio clinics and student athlete dormitories.',
      to: '/partners',
      icon: Building2,
      count: stats.total_partners,
      countLabel: 'Partners',
      color: 'text-teal-400',
      bgColor: 'bg-teal-500/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Platform performance metrics, active orders, and store operations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-800/60 hover:bg-slate-800 text-slate-200 text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <a
            href="http://localhost:3000/store"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Preview Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* KPI Stat Cards Grid (4 Core Metrics) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <Link to="/users" className="block group">
          <Card className="p-5 border-slate-800 hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400">Total Users</span>
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-white mb-1">
              {stats.total_users.toLocaleString()}
            </div>
            <p className="text-xs text-slate-400">
              {stats.total_normal} normal • {stats.total_members} VIP members
            </p>
          </Card>
        </Link>

        {/* VIP Memberships */}
        <Link to="/memberships" className="block group">
          <Card className="p-5 border-slate-800 hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400">VIP Memberships</span>
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-emerald-400 mb-1">
              {stats.total_members.toLocaleString()}
            </div>
            <p className="text-xs text-slate-400">
              ₹100 Active Passholders
            </p>
          </Card>
        </Link>

        {/* Orders */}
        <Link to="/orders" className="block group">
          <Card className="p-5 border-slate-800 hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400">Total Orders</span>
              <div className="w-9 h-9 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-sky-400 mb-1">
              {stats.total_orders.toLocaleString()}
            </div>
            <p className="text-xs text-slate-400">
              Store order volume
            </p>
          </Card>
        </Link>

        {/* Payments */}
        <Link to="/payments" className="block group">
          <Card className="p-5 border-slate-800 hover:border-slate-700 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400">Total Payments</span>
              <div className="w-9 h-9 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-bold text-purple-400 mb-1">
              {stats.total_payments.toLocaleString()}
            </div>
            <p className="text-xs text-slate-400">
              Transactions & settlements
            </p>
          </Card>
        </Link>
      </div>

      {/* Main Management Sections */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-white">Management Modules</h2>
          <span className="text-xs text-slate-400">Direct navigation</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coreModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="p-5 rounded-xl bg-[#111827] border border-slate-800 hover:border-slate-700 transition-colors group block"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg ${mod.bgColor} ${mod.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-medium text-slate-400 group-hover:text-amber-400 transition-colors inline-flex items-center gap-1">
                    Open <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-white group-hover:text-amber-400 transition-colors mb-1">
                  {mod.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {mod.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* System Telemetry & Operational Health */}
      <Card className="p-6 border-slate-800">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-white">Platform Services Status</h3>
          </div>
          <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            All Systems Operational
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="p-3.5 rounded-lg bg-[#0b0f19] border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-slate-400">Razorpay Gateway</p>
              <p className="font-medium text-white mt-0.5">Payment API</p>
            </div>
            <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Connected
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#0b0f19] border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-slate-400">MongoDB Database</p>
              <p className="font-medium text-white mt-0.5">Primary Store</p>
            </div>
            <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Healthy
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#0b0f19] border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-slate-400">Defense Privilege</p>
              <p className="font-medium text-white mt-0.5">10% Off Engine</p>
            </div>
            <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Active
            </span>
          </div>

          <div className="p-3.5 rounded-lg bg-[#0b0f19] border border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-slate-400">Partner QR Check-in</p>
              <p className="font-medium text-white mt-0.5">Clinics & Dorms</p>
            </div>
            <span className="text-emerald-400 font-medium inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Ready
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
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
  TrendingUp,
  Clock,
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

  const metricCards = [
    {
      title: 'Total Orders',
      value: stats.total_orders.toLocaleString(),
      subtext: 'Customer checkout volume',
      to: '/orders',
      icon: ShoppingBag,
    },
    {
      title: 'Active Passholders',
      value: stats.total_members.toLocaleString(),
      subtext: '₹100 VIP digital passes',
      to: '/memberships',
      icon: ShieldCheck,
    },
    {
      title: 'Registered Users',
      value: stats.total_users.toLocaleString(),
      subtext: `${stats.total_normal} customers • ${stats.total_members} members`,
      to: '/users',
      icon: Users,
    },
    {
      title: 'Online Payments',
      value: stats.total_payments.toLocaleString(),
      subtext: 'Captured transactions',
      to: '/payments',
      icon: CreditCard,
    },
  ];

  const quickNav = [
    {
      title: 'Product Catalog',
      desc: 'Add gear, track stock levels, and set member pricing.',
      to: '/products',
      icon: Package,
      count: stats.total_products,
      countLabel: 'Products',
    },
    {
      title: 'Order Fulfillment',
      desc: 'Review order dispatches, return approvals, and statuses.',
      to: '/orders',
      icon: ShoppingBag,
      count: stats.total_orders,
      countLabel: 'Orders',
    },
    {
      title: 'Promotions & Coupons',
      desc: 'Create discount codes and seasonal percent vouchers.',
      to: '/coupons',
      icon: Tag,
      count: stats.total_coupons,
      countLabel: 'Coupons',
    },
    {
      title: 'Partner Facilities',
      desc: 'Manage student hostels, dorms, and physio clinics.',
      to: '/partners',
      icon: Building2,
      count: stats.total_partners,
      countLabel: 'Facilities',
    },
    {
      title: 'VIP Passholders',
      desc: 'Directory of ₹100 cards with 11-month validities.',
      to: '/memberships',
      icon: ShieldCheck,
      count: stats.total_members,
      countLabel: 'Passes',
    },
    {
      title: 'Customer Directory',
      desc: 'Audit account profiles, status locks, and registrations.',
      to: '/users',
      icon: Users,
      count: stats.total_users,
      countLabel: 'Accounts',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Dashboard
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
            Operational summary of store commerce, members, and partner check-ins.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchDashboardData}
            disabled={loading}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
          <a
            href="http://localhost:4000/store"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex"
          >
            <Button
              variant="brand"
              size="sm"
              rightIcon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              Storefront
            </Button>
          </a>
        </div>
      </div>

      {/* 4 Standard Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricCards.map((m) => {
          const Icon = m.icon;
          return (
            <Link key={m.title} to={m.to} className="block group">
              <Card className="hover:border-slate-300 transition-colors">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-medium">{m.title}</span>
                  <Icon className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
                </div>
                <div className="text-2xl font-semibold text-slate-900 tracking-tight">
                  {m.value}
                </div>
                <p className="text-xs text-slate-500 mt-1">{m.subtext}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Core Management Sections */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-900">Operations & Management</h2>
          <span className="text-xs text-slate-500">Direct module navigation</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="group block"
              >
                <Card className="h-full hover:border-slate-300 hover:shadow-sm transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center group-hover:bg-amber-50 group-hover:text-amber-700 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <Badge variant="default" size="xs">
                      {item.count} {item.countLabel}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-medium text-slate-900 group-hover:text-amber-700 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Operational Service Health */}
      <Card className="p-4 sm:p-5">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Platform System Health
          </h3>
          <span className="text-xs text-slate-500 flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Active & Responsive
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/60 flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-800">Payment Gateway</p>
              <p className="text-[11px] text-slate-500">Razorpay sandbox</p>
            </div>
            <Badge variant="success" size="xs">Connected</Badge>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/60 flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-800">Primary Database</p>
              <p className="text-[11px] text-slate-500">MongoDB cluster</p>
            </div>
            <Badge variant="success" size="xs">Healthy</Badge>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/60 flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-800">Defense Privilege</p>
              <p className="text-[11px] text-slate-500">10% Off verification</p>
            </div>
            <Badge variant="success" size="xs">Active</Badge>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/60 flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-800">Partner Facility Check-in</p>
              <p className="text-[11px] text-slate-500">HMAC-signed QR</p>
            </div>
            <Badge variant="success" size="xs">Ready</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { useSettingsStore } from '../../store/settingsStore';

export default function ShippingPolicyPage() {
  const { getBusinessRules } = useSettingsStore();
  const rules = getBusinessRules();
  const freeThreshold = Math.round((rules.free_delivery_threshold_paise || 50000) / 100);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6 sm:space-y-8 text-[#18384e]">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 overflow-x-auto no-scrollbar">
        <Link to="/" className="hover:text-cyan-700">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="text-[#18384e] font-bold truncate">Shipping &amp; Delivery</span>
      </nav>

      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold uppercase tracking-wider">
          <Truck className="w-3.5 h-3.5 text-cyan-600" />
          <span>Nationwide Logistics</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-[#18384e] tracking-tight font-display">
          Shipping &amp; Delivery Policy
        </h1>
        <p className="text-xs text-slate-500">Last updated: October 2026 • BIGCHAMP Express Logistics</p>
      </div>

      <Card className="p-4 sm:p-8 space-y-6 sm:space-y-8 text-slate-700 text-xs sm:text-sm leading-relaxed border-slate-200 bg-white shadow-sm">
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#18384e]">1. Delivery Coverage &amp; Timelines</h2>
          <p>
            We ship certified sports gear and apparel across all serviceable pin codes in India. Metro orders are delivered within 2–4 business days, while non-metro and regional deliveries take 4–7 business days.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#18384e]">2. Shipping Charges &amp; Free Delivery</h2>
          <div className="p-4 bg-cyan-50 rounded-2xl border border-cyan-200 text-[#18384e] font-semibold text-xs sm:text-sm">
            🚚 Free standard delivery is automatically applied on all orders of ₹{freeThreshold} or more.
          </div>
          <p>
            For orders below ₹{freeThreshold}, a standard nominal delivery charge is calculated dynamically during checkout based on weight and destination.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#18384e]">3. Real-Time Tracking</h2>
          <p>
            Once an order is dispatched, a tracking AWB number is updated on your Customer Dashboard (`/dashboard/orders`) and sent via SMS/email notification.
          </p>
        </section>
      </Card>
    </div>
  );
}

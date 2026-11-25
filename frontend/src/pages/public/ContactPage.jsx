import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  MessageSquare,
  Clock,
  Sparkles,
  Send,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { useSettingsStore } from '../../store/settingsStore';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const { getSiteContact } = useSettingsStore();
  const contact = getSiteContact();

  const [form, setForm] = useState({
    name: '',
    contact: '',
    category: 'GEAR_INQUIRY',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contact.trim() || !form.message.trim()) {
      toast.error('Please complete all required fields.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      toast.success('Your message has been received! A Bigchamp coach will reach out within 24 hours.', {
        duration: 5000,
        icon: '📨',
      });
      setForm({ name: '', contact: '', category: 'GEAR_INQUIRY', message: '' });
    }, 700);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 text-[#18384e]">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 overflow-x-auto no-scrollbar">
        <Link to="/" className="hover:text-cyan-700 shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
        <span className="text-[#18384e] font-bold truncate">Contact Customer Support</span>
      </nav>

      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-mono font-bold uppercase tracking-wider">
          <MessageSquare className="w-3.5 h-3.5 text-cyan-600" />
          <span>24/7 Dedicated Athlete Helpline</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-[#18384e]">
          We’re Here for Your Game.
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
          Questions regarding equipment specifications, order delivery, dormitory bookings, or sports physio sessions? Connect with our dedicated support specialists.
        </p>
      </div>

      {/* 4 Contact Channels Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Helpline */}
        <a
          href={`tel:${contact.phone || '+919876543210'}`}
          className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-cyan-500/50 hover:shadow-md transition-all shadow-xs group block"
        >
          <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Phone className="w-5 h-5" />
          </div>
          <div className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider">
            Call or WhatsApp
          </div>
          <div className="text-sm font-bold text-[#18384e] group-hover:text-cyan-700 transition-colors mt-0.5">
            {contact.phone || '+91 98765 43210'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Available 9 AM - 9 PM IST</div>
        </a>

        {/* Email */}
        <a
          href={`mailto:${contact.email || 'support@bigchamp.in'}`}
          className="p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-amber-500/50 hover:shadow-md transition-all shadow-xs group block"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Mail className="w-5 h-5" />
          </div>
          <div className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider">
            Official Email
          </div>
          <div className="text-sm font-bold text-[#18384e] group-hover:text-amber-700 transition-colors mt-0.5 truncate">
            {contact.email || 'support@bigchamp.in'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Guaranteed 24-hr reply</div>
        </a>

        {/* Operating Hours */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs block">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <div className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider">
            Store &amp; Dispatch
          </div>
          <div className="text-sm font-bold text-[#18384e] mt-0.5">Monday &ndash; Saturday</div>
          <div className="text-[11px] text-slate-500 mt-1">Same-day dispatch before 2 PM</div>
        </div>

        {/* Location */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs block">
          <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center mb-3">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="text-[10px] uppercase font-mono font-bold text-slate-500 tracking-wider">
            Sports Arena Hub
          </div>
          <div className="text-sm font-bold text-[#18384e] mt-0.5 truncate">
            {contact.address || 'Bengaluru, Karnataka'}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Nationwide shipping</div>
        </div>
      </div>

      {/* Main Grid: Contact Form + FAQ Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Interactive Contact Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold font-display text-[#18384e]">
              Send us a Message
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Fill out the details below and an athletic specialist will respond promptly.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white text-[#18384e] placeholder-slate-400 focus:outline-none focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Phone or Email *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 9876543210 or email"
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  required
                  className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white text-[#18384e] placeholder-slate-400 focus:outline-none focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Inquiry Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white text-[#18384e] focus:outline-none focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 transition-colors cursor-pointer"
              >
                <option value="GEAR_INQUIRY">Sports Gear &amp; Equipment Advice</option>
                <option value="ORDER_SUPPORT">Order Tracking &amp; Delivery Status</option>
                <option value="MEMBERSHIP">₹100 VIP Athlete Pass &amp; Privileges</option>
                <option value="DORMITORY">Hostel &amp; Dormitory Accommodations</option>
                <option value="PHYSIO">Sports Physio &amp; Rehabilitation</option>
                <option value="DEFENSE">Armed Forces &amp; Veteran Concession</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Your Message *
              </label>
              <textarea
                rows={4}
                placeholder="Tell us what you need help with (bat weight preference, order issue, hostel dates)..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
                className="w-full px-4 py-3 text-xs sm:text-sm rounded-xl border border-slate-200 bg-white text-[#18384e] placeholder-slate-400 focus:outline-none focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-cyan-600/20 active:scale-95 disabled:opacity-50"
            >
              {submitting ? (
                <span>Sending Message...</span>
              ) : (
                <>
                  <Send className="w-4 h-4 text-white" />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Fast Help Box & FAQs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-3xl bg-white border border-slate-200/90 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 font-bold text-cyan-700 text-sm">
              <Sparkles className="w-4 h-4 text-cyan-600" />
              <span>Instant Answers</span>
            </div>

            <div className="space-y-3 divide-y divide-slate-200 text-xs text-slate-600">
              <div className="pt-2 first:pt-0 space-y-1">
                <p className="font-bold text-[#18384e]">How do I track my shipment?</p>
                <p className="text-slate-500">
                  Orders are dispatched within 24 hours. You can view real-time tracking in{' '}
                  <Link to="/orders" className="text-cyan-700 hover:underline">
                    My Orders
                  </Link>
                  .
                </p>
              </div>

              <div className="pt-3 space-y-1">
                <p className="font-bold text-[#18384e]">How does the 7-day exchange work?</p>
                <p className="text-slate-500">
                  If your gear size or weight doesn't feel right, initiate an exchange directly from your account within 7 days.
                </p>
              </div>

              <div className="pt-3 space-y-1">
                <p className="font-bold text-[#18384e]">How do defense personnel get 10% off?</p>
                <p className="text-slate-500">
                  Select Defense Privilege at checkout or message our WhatsApp helpline with your ID for immediate validation.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs text-slate-600 space-y-2">
            <div className="font-bold text-[#18384e] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-700" />
              <span>Bigchamp Athletic Promise</span>
            </div>
            <p className="text-slate-500 text-[11px] leading-relaxed">
              Every query is handled directly by active coaches and athletic gear specialists, never automated bots.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

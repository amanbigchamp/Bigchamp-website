import React from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  ShieldCheck,
  Building2,
  Activity,
  CreditCard,
  Target,
  Sparkles,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Award,
  Users,
} from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 text-[#18384e]">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 overflow-x-auto no-scrollbar">
        <Link to="/" className="hover:text-cyan-700 shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
        <span className="text-[#18384e] font-bold truncate">About Bigchamp</span>
      </nav>

      {/* Hero Section */}
      <div className="relative p-6 sm:p-12 rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-sm space-y-6">
        <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-mono font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
          <span>India's Integrated Sports &amp; Athlete Ecosystem</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display leading-tight text-[#18384e]">
          BORN TO WIN.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 via-sky-600 to-amber-600">
            SARHAD SE STADIUM TAK.
          </span>
        </h1>

        <p className="text-sm sm:text-lg text-slate-600 max-w-3xl leading-relaxed">
          BIGCHAMP was founded on a simple, non-negotiable belief: an athlete’s dream should never be defeated by lack of equipment, expensive hostel accommodations during trials, or inaccessible sports injury care. We bring tournament equipment, verified athlete dormitories, and recovery clinics together into one unified national platform.
        </p>

        {/* Impact Numbers Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="text-2xl sm:text-3xl font-black text-cyan-700 font-mono">50K+</div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wider mt-0.5">Active Athletes</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="text-2xl sm:text-3xl font-black text-amber-700 font-mono">100%</div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wider mt-0.5">Coach Tested</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">28</div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wider mt-0.5">States Covered</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="text-2xl sm:text-3xl font-black text-purple-700 font-mono">₹100</div>
            <div className="text-[11px] text-slate-500 uppercase tracking-wider mt-0.5">VIP Pass Fee</div>
          </div>
        </div>
      </div>

      {/* 4 Core Infrastructure Pillars */}
      <div className="space-y-6">
        <div className="text-center sm:text-left space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#18384e]">
            The Bigchamp Architecture
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Four pillars designed to support Indian athletes at every step of their career.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Pillar 1 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200/90 space-y-4 hover:border-cyan-500/50 hover:shadow-md transition-all shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-700 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[#18384e]">
              Tournament Sports Equipment
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Grade 1 English Willow cricket bats, FIFA-certified match balls, carbon plate sprint spikes, and athletic compression apparel. Sourced directly from verified manufacturers with no middlemen markups.
            </p>
            <Link
              to="/store"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-700 hover:text-cyan-800 transition-colors"
            >
              <span>Explore Gear Store</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Pillar 2 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200/90 space-y-4 hover:border-sky-500/50 hover:shadow-md transition-all shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[#18384e]">
              Verified Athlete Accommodations
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Safe, affordable dormitories and hostels situated within 5 km of major stadiums, state sports academies, and Sports Authority of India (SAI) trial centres across India.
            </p>
            <Link
              to="/dormitory"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 hover:text-sky-800 transition-colors"
            >
              <span>View Partner Hostels</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Pillar 3 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200/90 space-y-4 hover:border-purple-500/50 hover:shadow-md transition-all shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[#18384e]">
              Sports Physio &amp; Injury Care
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Certified post-match recovery sessions, biomechanical posture testing, and personalized injury rehabilitation consultations to help athletes stay match-ready year-round.
            </p>
            <Link
              to="/physio"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-800 transition-colors"
            >
              <span>Explore Physio Care</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Pillar 4 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200/90 space-y-4 hover:border-emerald-500/50 hover:shadow-md transition-all shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[#18384e]">
              Armed Forces &amp; Student Subsidies
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Dedicated privileges for Indian military, paramilitary, veterans, and grassroots academy students: an exclusive 10% defense concession and free shipping on all orders above ₹500.
            </p>
            <Link
              to="/membership"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors"
            >
              <span>Learn About Privileges</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bigchamp Promise Checklist */}
      <div className="p-6 sm:p-9 rounded-3xl bg-white border border-slate-200/90 space-y-6 shadow-sm">
        <h3 className="text-xl font-bold font-display text-[#18384e]">
          Our Guarantees to Athletes
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-sm text-slate-600">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-[#18384e]">
              <CheckCircle2 className="w-4 h-4 text-cyan-600 shrink-0" />
              <span>100% Genuine Match Willow</span>
            </div>
            <p className="text-slate-500 text-xs">Every bat is hand-inspected for weight balance, grain alignment, and edge profile.</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-[#18384e]">
              <CheckCircle2 className="w-4 h-4 text-cyan-600 shrink-0" />
              <span>7-Day Replacement Policy</span>
            </div>
            <p className="text-slate-500 text-xs">If the size, weight, or specification does not match your playing style, exchange it easily.</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-[#18384e]">
              <CheckCircle2 className="w-4 h-4 text-cyan-600 shrink-0" />
              <span>Direct Coach Helpline</span>
            </div>
            <p className="text-slate-500 text-xs">Get unbiased equipment advice from practicing sports coaches before you buy.</p>
          </div>
        </div>
      </div>

      {/* Call to Action Bar */}
      <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-[#18384e] to-[#204965] border border-[#2f7d94]/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Ready to Elevate Your Game?
          </h3>
          <p className="text-xs sm:text-sm text-slate-200">
            Activate your ₹100 VIP Athlete Pass or explore our tournament catalog today.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Link
            to="/membership"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs uppercase tracking-wider text-center transition-all shadow-md shadow-cyan-500/20"
          >
            Get VIP Pass (₹100)
          </Link>
          <Link
            to="/store"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider text-center transition-all border border-white/20"
          >
            Explore Store
          </Link>
        </div>
      </div>
    </div>
  );
}

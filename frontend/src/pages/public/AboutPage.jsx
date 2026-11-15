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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 text-white">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-400 overflow-x-auto no-scrollbar">
        <Link to="/" className="hover:text-cyan-400 shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-600" />
        <span className="text-white font-bold truncate">About Bigchamp</span>
      </nav>

      {/* Hero Section */}
      <div className="relative p-6 sm:p-12 rounded-3xl bg-[#060b16]/90 border border-white/15 overflow-hidden shadow-2xl space-y-6">
        <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-mono font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>India's Integrated Sports &amp; Athlete Ecosystem</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display leading-tight">
          BORN TO WIN.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-400">
            SARHAD SE STADIUM TAK.
          </span>
        </h1>

        <p className="text-sm sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
          BIGCHAMP was founded on a simple, non-negotiable belief: an athlete’s dream should never be defeated by lack of equipment, expensive hostel accommodations during trials, or inaccessible sports injury care. We bring tournament equipment, verified athlete dormitories, and recovery clinics together into one unified national platform.
        </p>

        {/* Impact Numbers Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10">
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <div className="text-2xl sm:text-3xl font-black text-cyan-300 font-mono">50K+</div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Active Athletes</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <div className="text-2xl sm:text-3xl font-black text-amber-300 font-mono">100%</div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">Coach Tested</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <div className="text-2xl sm:text-3xl font-black text-emerald-300 font-mono">28</div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">States Covered</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
            <div className="text-2xl sm:text-3xl font-black text-purple-300 font-mono">₹100</div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider mt-0.5">VIP Pass Fee</div>
          </div>
        </div>
      </div>

      {/* 4 Core Infrastructure Pillars */}
      <div className="space-y-6">
        <div className="text-center sm:text-left space-y-1">
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">
            The Bigchamp Architecture
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Four pillars designed to support Indian athletes at every step of their career.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Pillar 1 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-[#060b16]/85 border border-white/15 space-y-4 hover:border-cyan-400/40 transition-colors shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Tournament Sports Equipment
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Grade 1 English Willow cricket bats, FIFA-certified match balls, carbon plate sprint spikes, and athletic compression apparel. Sourced directly from verified manufacturers with no middlemen markups.
            </p>
            <Link
              to="/store"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <span>Explore Gear Store</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Pillar 2 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-[#060b16]/85 border border-white/15 space-y-4 hover:border-sky-400/40 transition-colors shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Verified Athlete Accommodations
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Safe, affordable dormitories and hostels situated within 5 km of major stadiums, state sports academies, and Sports Authority of India (SAI) trial centres across India.
            </p>
            <Link
              to="/dormitory"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors"
            >
              <span>View Partner Hostels</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Pillar 3 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-[#060b16]/85 border border-white/15 space-y-4 hover:border-purple-400/40 transition-colors shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Sports Physio &amp; Injury Care
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Certified post-match recovery sessions, biomechanical posture testing, and personalized injury rehabilitation consultations to help athletes stay match-ready year-round.
            </p>
            <Link
              to="/physio"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 hover:text-purple-300 transition-colors"
            >
              <span>Explore Physio Care</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Pillar 4 */}
          <div className="p-6 sm:p-7 rounded-3xl bg-[#060b16]/85 border border-white/15 space-y-4 hover:border-emerald-400/40 transition-colors shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Armed Forces &amp; Student Subsidies
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Dedicated privileges for Indian military, paramilitary, veterans, and grassroots academy students: an exclusive 10% defense concession and free shipping on all orders above ₹500.
            </p>
            <Link
              to="/membership"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <span>Learn About Privileges</span> <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bigchamp Promise Checklist */}
      <div className="p-6 sm:p-9 rounded-3xl bg-[#060b16]/85 border border-white/15 space-y-6 shadow-xl">
        <h3 className="text-xl font-bold font-display text-white">
          Our Guarantees to Athletes
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-sm text-slate-300">
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-white">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>100% Genuine Match Willow</span>
            </div>
            <p className="text-slate-400 text-xs">Every bat is hand-inspected for weight balance, grain alignment, and edge profile.</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-white">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>7-Day Replacement Policy</span>
            </div>
            <p className="text-slate-400 text-xs">If the size, weight, or specification does not match your playing style, exchange it easily.</p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 font-bold text-white">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Direct Coach Helpline</span>
            </div>
            <p className="text-slate-400 text-xs">Get unbiased equipment advice from practicing sports coaches before you buy.</p>
          </div>
        </div>
      </div>

      {/* Call to Action Bar */}
      <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-cyan-950/80 via-slate-900 to-slate-950 border border-cyan-400/30 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-xl sm:text-2xl font-bold text-white">
            Ready to Elevate Your Game?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">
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

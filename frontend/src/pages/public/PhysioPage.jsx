import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldCheck, QrCode, Stethoscope, CheckCircle2, ArrowRight } from 'lucide-react';

export default function PhysioPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-[#18384e]">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-800 text-xs font-bold uppercase tracking-wider">
          <Activity className="w-3.5 h-3.5 text-purple-600" />
          <span>Sports Healthcare &amp; Rehab</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-syne font-black text-[#18384e] tracking-tight">
          Sports Physiotherapy &amp; Recovery Clinics
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
          Certified sports injury prevention, athletic rehabilitation, and physical therapy through BIGCHAMP's affiliated healthcare provider network.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-7 rounded-3xl bg-white border border-slate-200/90 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 border border-purple-200 text-purple-700 flex items-center justify-center font-bold">
            <Stethoscope className="w-6 h-6 text-purple-600" />
          </div>
          <h3 className="font-syne font-bold text-lg text-[#18384e]">Member Concessions</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Active BIGCHAMP passholders receive priority consultation appointments and preferential rates on sports physical therapy, post-match recovery sessions, and biomechanical posture assessments.
          </p>
          <Link to="/membership" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#d97862] hover:text-[#c96853] transition-colors">
            <span>Check Membership Benefits</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-7 rounded-3xl bg-white border border-slate-200/90 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center font-bold">
            <QrCode className="w-6 h-6 text-amber-600" />
          </div>
          <h3 className="font-syne font-bold text-lg text-[#18384e]">Clinic Verification</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Visiting an affiliated clinic? Present your signed BIGCHAMP QR pass on your mobile device at reception for instant eligibility check and privilege redemption.
          </p>
          <Link to="/membership" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2f7d94] hover:text-[#18384e] transition-colors">
            <span>Open Digital Pass</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Clinical Standards */}
      <div className="p-7 sm:p-9 rounded-3xl bg-white border border-slate-200/90 space-y-6 shadow-sm">
        <h3 className="font-syne font-bold text-lg text-[#18384e]">Certified Medical Standards</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-sm text-slate-600">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-[#18384e]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Doctor-Led Physio</span>
            </div>
            <p className="text-slate-500 text-xs">All therapy supervised by certified sports physiotherapists with academy experience.</p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-[#18384e]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Fast-Track Recovery</span>
            </div>
            <p className="text-slate-500 text-xs">Specialized recovery protocols designed to return athletes safely to tournament readiness.</p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-[#18384e]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Preventative Screening</span>
            </div>
            <p className="text-slate-500 text-xs">Pre-season motion analysis and injury screening to build lasting endurance.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, QrCode, MapPin, CheckCircle2, ArrowRight } from 'lucide-react';

export default function DormitoryPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 text-[#18384e]">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold uppercase tracking-wider">
          <Building2 className="w-3.5 h-3.5 text-[#2f7d94]" />
          <span>Affiliated Sports Accommodations</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-syne font-black text-[#18384e] tracking-tight">
          Partner Sports Dormitories &amp; Hostels
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
          Affordable, secure hostel and dormitory accommodations for competing athletes, tournament squads, and training camps across major sports hubs in India.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-7 rounded-3xl bg-white border border-slate-200/90 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center font-bold">
            <QrCode className="w-6 h-6 text-amber-600" />
          </div>
          <h3 className="font-syne font-bold text-lg text-[#18384e]">Member QR Check-in</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Active BIGCHAMP Digital Passholders enjoy subsidized daily and weekly stay rates at partner sports dormitories. Simply present your dynamic security QR code at the facility reception for immediate verification.
          </p>
          <Link to="/membership" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#d97862] hover:text-[#c96853] transition-colors">
            <span>View Your Digital Pass</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-7 rounded-3xl bg-white border border-slate-200/90 space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-[#2f7d94] flex items-center justify-center font-bold">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="font-syne font-bold text-lg text-[#18384e]">Facility Onboarding</h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Are you a sports academy, hostel, or dormitory operator? Join the BIGCHAMP partner network to receive athlete bookings, automated QR verification, and regular settlements.
          </p>
          <Link to="/contact" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2f7d94] hover:text-[#18384e] transition-colors">
            <span>Partner Inquiries</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Verified Standards */}
      <div className="p-7 sm:p-9 rounded-3xl bg-white border border-slate-200/90 space-y-6 shadow-sm">
        <h3 className="font-syne font-bold text-lg text-[#18384e]">Partner Facility Standards</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs sm:text-sm text-slate-600">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-[#18384e]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Athletic Nutrition</span>
            </div>
            <p className="text-slate-500 text-xs">Hygienic athlete mess and high-protein dietary options available.</p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-[#18384e]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Proximity to Arenas</span>
            </div>
            <p className="text-slate-500 text-xs">Located within 5 km of stadiums and major SAI selection facilities.</p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-[#18384e]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>24/7 Security</span>
            </div>
            <p className="text-slate-500 text-xs">CCTV monitored, biometric access, and secure gear locker rooms.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

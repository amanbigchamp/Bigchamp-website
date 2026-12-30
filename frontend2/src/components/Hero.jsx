import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-16 sm:pt-14 sm:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Clean Copy */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EEF5F7] text-[#2F7D94] text-xs font-semibold">
            <span>Sports Gear · Stays · Recovery</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#18384E] leading-[1.08]">
            Everything an athlete needs.{' '}
            <span className="text-[#2F7D94]">One place.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-lg">
            Match-grade sports equipment, verified stadium dormitories, and doctor-led physiotherapy — built for athletes, defense cadets, and scholars.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#products"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#18384E] hover:bg-[#214b68] text-white text-sm font-semibold shadow-sm transition-all"
            >
              <span>Shop Gear</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#vip"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#18384E] text-sm font-semibold transition-all"
            >
              <span>₹100 VIP Pass</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Coach-tested equipment
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Free shipping &gt; ₹500
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              15% VIP off
            </span>
          </div>
        </div>

        {/* Right Clean Showcase Card */}
        <div className="lg:col-span-6">
          <div className="relative rounded-3xl overflow-hidden bg-slate-100 aspect-[4/3] shadow-xl">
            <img
              src="/images/hero_stadium.jpg"
              alt="Bigchamp Sports Ecosystem"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

            {/* Clean Floating Bottom Badge */}
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md shadow-lg">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  All-Access Pass
                </div>
                <div className="text-sm font-bold text-[#18384E]">
                  ₹100/yr · 15% Off + 100 Cookey
                </div>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md shadow-lg hidden sm:block">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Pan-India
                </div>
                <div className="text-sm font-bold text-[#2F7D94]">
                  Gear · Stays · Physio
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

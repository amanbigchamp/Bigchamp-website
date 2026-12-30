import React from 'react';
import { ArrowRight, Check } from 'lucide-react';

export function VipBanner({ onJoinVip }) {
  return (
    <section id="vip" className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
      <div className="rounded-3xl bg-gradient-to-br from-[#EEF5F7] via-[#F4F8FA] to-white border border-slate-200/80 p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <span className="inline-block px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#D97862]">
            All-Access Membership
          </span>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#18384E]">
            Bigchamp VIP Pass — ₹100/year
          </h2>

          <p className="text-sm sm:text-base text-slate-600 max-w-lg">
            One simple annual pass that unlocks flat 15% store savings, 100 Cookey tokens, priority dormitory stays, and quarterly physio consults.
          </p>

          <div className="grid grid-cols-2 gap-3 max-w-md text-xs font-semibold text-[#18384E]">
            {['15% Store Discount', '100 Cookey Bonus', 'Priority Stays', 'Physio Consults'].map((p) => (
              <div key={p} className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span>{p}</span>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onJoinVip}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#D97862] hover:bg-[#c96853] text-white text-sm font-semibold shadow-md transition-all cursor-pointer"
            >
              <span>Get VIP Pass · ₹100</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex justify-center">
          <div className="w-full max-w-sm rounded-3xl p-7 bg-[#18384E] text-white shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <span className="font-extrabold tracking-wider text-sm">BIGCHAMP</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold">
                VIP PASS
              </span>
            </div>
            <div>
              <div className="text-[11px] text-slate-300">Annual Membership</div>
              <div className="text-3xl font-extrabold mt-0.5">
                ₹100<span className="text-xs font-normal text-slate-300">/yr</span>
              </div>
            </div>
            <div className="pt-4 border-t border-white/15 flex items-center justify-between text-xs text-slate-300">
              <span>15% Store Off</span>
              <span className="text-emerald-300 font-semibold">Instant Activation</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

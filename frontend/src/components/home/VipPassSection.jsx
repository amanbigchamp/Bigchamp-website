import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Truck, ArrowRight, Zap, QrCode, CheckCircle2 } from 'lucide-react';
import { Card3DTilt } from '../3d/Card3DTilt';
import { useSettingsStore } from '../../store/settingsStore';
import { useAuthStore } from '../../store/authStore';
import { BrandLockup } from '../brand/BrandLockup';

export function VipPassSection() {
  const { settings, fetchSettings, getBusinessRules } = useSettingsStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const rules = getBusinessRules();
  const membershipSettings = settings?.membership_settings || {};

  const price = membershipSettings.price_paise
    ? Math.round(membershipSettings.price_paise / 100)
    : Math.round((rules.card_fee_paise || 10000) / 100);

  const validityDays = membershipSettings.validity_days || rules.card_validity_days || 334;
  const discountPercent = rules.default_member_discount_percent || 15;
  const displayName = membershipSettings.display_name || 'BIGCHAMP Athlete Club';

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="relative rounded-xl bg-[#fffdf8] border border-[#dedfd6] p-5 sm:p-10 lg:p-14 overflow-hidden shadow-[0_14px_40px_rgba(38,54,67,.08)]">

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Description & Benefits */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200/80 text-[#d97862] text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#d97862]" />
              <span>VIP Athlete Pass · Exclusive Membership</span>
            </div>

            <div className="space-y-2">
              <h2 className="font-syne font-black text-2xl sm:text-3xl lg:text-4xl text-[#18384e] tracking-tight uppercase leading-tight">
                UNLOCK FLAT {discountPercent}% OFF <span className="text-[#d97862]">ON EVERY ORDER.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#667883] leading-relaxed max-w-xl">
                Elevate your sporting journey with the official {displayName}. Enjoy guaranteed member discounts, priority drops, subsidized sports dormitories, and match privileges.
              </p>
            </div>

            {/* Dynamic Benefits Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-syne font-bold text-[#18384e]">Flat {discountPercent}% Store Discount</h4>
                  <p className="text-[11px] text-[#667883] mt-0.5">Applied automatically to every item in your cart.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-sm">
                <Truck className="w-5 h-5 text-[#2f7d94] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-syne font-bold text-[#18384e]">Free Insured Delivery</h4>
                  <p className="text-[11px] text-[#667883] mt-0.5">No minimum order threshold for active passholders.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-sm">
                <ShieldCheck className="w-5 h-5 text-[#2f7d94] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-syne font-bold text-[#18384e]">Priority Equipment Drops</h4>
                  <p className="text-[11px] text-[#667883] mt-0.5">Early access to limited willow runs and gear.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-sm">
                <Zap className="w-5 h-5 text-[#d97862] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-syne font-bold text-[#18384e]">Dormitory & Physio Perks</h4>
                  <p className="text-[11px] text-[#667883] mt-0.5">Subsidized tournament stay and sports therapy.</p>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center gap-4">
              <Link
                to="/membership"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#d97862] to-[#c96853] hover:from-[#c96853] hover:to-[#b55845] text-white font-black text-sm uppercase tracking-wider shadow-lg shadow-[#d97862]/25 transition-all hover:scale-[1.02] cursor-pointer"
              >
                <span>JOIN VIP CLUB · ₹{price} / {validityDays} DAYS</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </Link>

              <span className="text-xs text-[#667883] font-mono">
                Instant digital card activation upon checkout
              </span>
            </div>
          </div>

          {/* Right Column: 3D Glowing Digital Member Card */}
          <div className="lg:col-span-5 flex justify-center">
            <Card3DTilt maxTilt={4} scale={1.01} glare={false} className="w-full max-w-sm rounded-xl">
              <div className="relative rounded-xl p-7 bg-[#f7f5ef] border border-[#dedfd6] shadow-[0_14px_38px_rgba(38,54,67,.10)] overflow-hidden flex flex-col justify-between min-h-[260px]">

                {/* Card Top */}
                <div className="flex items-center justify-between">
                  <BrandLockup
                    asLink={false}
                    tagline="Athlete Pass"
                    className="bc-brand-lockup-card"
                  />

                  <span className="px-2.5 py-1 rounded-md bg-[#fffdf8] border border-[#dedfd6] text-[#94583e] font-mono text-[10px] font-black tracking-wider uppercase">
                    VIP PASS
                  </span>
                </div>

                {/* Card Center: Dynamic Passholder Info */}
                <div className="py-4 space-y-1">
                  <span className="text-[9px] uppercase tracking-widest text-[#697887] font-mono">
                    PASSHOLDER NAME
                  </span>
                  <div className="font-black text-[#172d3f] text-lg font-display tracking-wide">
                    {user?.full_name ? user.full_name.toUpperCase() : 'CHAMPION ATHLETE'}
                  </div>
                  <div className="text-[11px] font-mono text-[#94583e]">
                    ID: BC-{user?._id ? user._id.slice(-8).toUpperCase() : 'PASS-2026-PRO'}
                  </div>
                </div>

                {/* Card Bottom */}
                <div className="flex items-center justify-between pt-3 border-t border-[#dedfd6] text-[10px] font-mono text-[#697887]">
                  <div>
                    <span className="text-[#697887] block">VALIDITY</span>
                    <span className="text-[#172d3f] font-bold">{validityDays} DAYS</span>
                  </div>
                  <div>
                    <span className="text-[#697887] block">STORE DISCOUNT</span>
                    <span className="text-[#94583e] font-bold">{discountPercent}% FLAT</span>
                  </div>
                  <div className="w-8 h-8 rounded-md bg-[#fffdf8] border border-[#dedfd6] flex items-center justify-center text-[#94583e]">
                    <QrCode className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </Card3DTilt>
          </div>
        </div>
      </div>
    </section>
  );
}

export default VipPassSection;

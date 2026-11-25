import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Package,
} from 'lucide-react';
import { useSettingsStore } from '../../store/settingsStore';
import { BrandLockup } from '../brand/BrandLockup';

export function EcommerceFooter() {
  const { getSiteContact } = useSettingsStore();
  const contact = getSiteContact();

  return (
    <footer className="bg-[#f8faf9] text-slate-600 pt-16 pb-12 border-t border-[#dde5e4]">
      {/* 1. SHOPPING TRUST PILLARS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-[#dde5e4]">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center shrink-0 text-[#2f7d94]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[#18384e] text-sm font-bold">100% Genuine Gear</h4>
              <p className="text-slate-500 text-xs mt-0.5">Coach-tested match willow &amp; balls</p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center shrink-0 text-[#2f7d94]">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[#18384e] text-sm font-bold">Free Insured Delivery</h4>
              <p className="text-slate-500 text-xs mt-0.5">On orders above ₹500 in India</p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center shrink-0 text-[#2f7d94]">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[#18384e] text-sm font-bold">7-Day Easy Exchange</h4>
              <p className="text-slate-500 text-xs mt-0.5">Size &amp; spec replacement guarantee</p>
            </div>
          </div>

          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center shrink-0 text-[#2f7d94]">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-[#18384e] text-sm font-bold">Dedicated Gear Support</h4>
              <p className="text-slate-500 text-xs mt-0.5">Advice from sporting specialists</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. COMMERCE NAVIGATION LINKS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand & Store Overview */}
          <div className="lg:col-span-2 space-y-4">
            <BrandLockup asLink tagline="Sports Commerce" />
            <p className="text-slate-500 text-sm leading-relaxed max-w-sm">
              Certified match equipment, athletic footwear, and performance apparel delivered directly to tournament players and sports squads across India.
            </p>
            <div className="space-y-2 text-sm text-slate-500 pt-2 font-mono">
              <div className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-[#2f7d94] shrink-0" />
                <span>{contact.phone || '+91 98765 43210'}</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-[#2f7d94] shrink-0" />
                <span>{contact.email || 'store@bigchamp.in'}</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <MapPin className="w-4 h-4 text-[#2f7d94] shrink-0" />
                <span>{contact.address || 'BIGCHAMP Sports Arena, India'}</span>
              </div>
            </div>
          </div>

          {/* Shop Categories */}
          <div>
            <h4 className="text-[#18384e] text-sm font-bold tracking-wider uppercase mb-4">
              Shop Gear &amp; Apparel
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/store" className="hover:text-[#2f7d94] transition-colors">
                  All Sports Products
                </Link>
              </li>
              <li>
                <Link to="/store?category=Cricket" className="hover:text-[#2f7d94] transition-colors">
                  Cricket Bats &amp; Equipment
                </Link>
              </li>
              <li>
                <Link to="/store?category=Football" className="hover:text-[#2f7d94] transition-colors">
                  Footballs &amp; Training Gear
                </Link>
              </li>
              <li>
                <Link to="/store?category=Footwear" className="hover:text-[#2f7d94] transition-colors">
                  Spikes &amp; Running Shoes
                </Link>
              </li>
              <li>
                <Link to="/offers" className="text-[#d97862] hover:text-[#c96853] font-semibold transition-colors">
                  Active Discount Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-[#18384e] text-sm font-bold tracking-wider uppercase mb-4">
              Customer Support
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/orders" className="hover:text-[#2f7d94] transition-colors flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-[#2f7d94]" />
                  <span>Track Your Order</span>
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-[#2f7d94] transition-colors">
                  Shipping &amp; Delivery
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-[#2f7d94] transition-colors">
                  Returns &amp; Refunds
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#2f7d94] transition-colors">
                  Terms of Purchase
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#2f7d94] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#2f7d94] transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* BigChamp Corporate Ecosystem Links */}
          <div className="bg-white p-5 rounded-2xl border border-[#dde5e4] shadow-xs">
            <h4 className="text-[#2f7d94] text-xs font-black tracking-wider uppercase mb-3 flex items-center gap-1.5">
              <span>BigChamp Ecosystem</span>
              <ExternalLink className="w-3 h-3" />
            </h4>
            <p className="text-slate-500 text-xs mb-3">
              Beyond gear, BigChamp offers complete athletic infrastructure:
            </p>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="text-slate-600 hover:text-[#2f7d94] transition-colors font-medium flex items-center gap-1">
                  <span>🏢 Main Brand Hub</span>
                </Link>
              </li>
              <li>
                <Link to="/cookey" className="text-slate-600 hover:text-[#2f7d94] transition-colors font-medium flex items-center gap-1">
                  <span>🍪 Cookey Nutrition</span>
                </Link>
              </li>
              <li>
                <Link to="/dormitory" className="text-slate-600 hover:text-[#2f7d94] transition-colors font-medium flex items-center gap-1">
                  <span>🛏️ Sports Dormitory</span>
                </Link>
              </li>
              <li>
                <Link to="/physio" className="text-slate-600 hover:text-[#2f7d94] transition-colors font-medium flex items-center gap-1">
                  <span>🩺 Sports Physio &amp; Rehab</span>
                </Link>
              </li>
              <li>
                <Link to="/membership" className="text-slate-600 hover:text-[#2f7d94] transition-colors font-medium flex items-center gap-1">
                  <span>🎟️ VIP Digital Pass</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 3. PAYMENT BADGES & COPYRIGHT */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-[#dde5e4] text-xs text-slate-500 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div>
          &copy; {new Date().getFullYear()} BIGCHAMP Sports Store. All rights reserved. 100% Genuine Athletic Products.
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-end text-slate-500">
          <span className="text-[11px] font-semibold text-slate-500">Secure Payments:</span>
          <span className="px-2 py-0.5 rounded bg-white border border-[#dde5e4] text-[10px] font-bold text-slate-700 shadow-2xs">UPI</span>
          <span className="px-2 py-0.5 rounded bg-white border border-[#dde5e4] text-[10px] font-bold text-slate-700 shadow-2xs">RuPay</span>
          <span className="px-2 py-0.5 rounded bg-white border border-[#dde5e4] text-[10px] font-bold text-slate-700 shadow-2xs">Visa / MC</span>
          <span className="px-2 py-0.5 rounded bg-white border border-[#dde5e4] text-[10px] font-bold text-slate-700 shadow-2xs">NetBanking</span>
          <span className="px-2 py-0.5 rounded bg-white border border-[#dde5e4] text-[10px] font-bold text-slate-700 shadow-2xs">COD</span>
        </div>
      </div>
    </footer>
  );
}

export default EcommerceFooter;

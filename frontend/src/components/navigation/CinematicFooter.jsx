import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ExternalLink, Instagram, Youtube, Facebook, Twitter, Package } from 'lucide-react';
import { useSettingsStore } from '../../store/settingsStore';
import { BrandLockup } from '../brand/BrandLockup';

export function CinematicFooter() {
  const { getSiteContact, settings } = useSettingsStore();
  const contact = getSiteContact();
  const social = settings?.social_links || {};

  return (
    <footer className="relative z-20 w-full bg-[#f8faf9] text-slate-600 pt-16 pb-12 border-t border-[#dde5e4] select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top: Brand & Navigation Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12 pb-12 border-b border-[#dde5e4]">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <BrandLockup
              asLink
              tagline="Sports Commerce"
            />

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm">
              Handcrafted English Willow cricket bats, FIFA-grade tournament balls, high-velocity running footwear, and athletic activewear engineered for champions across India.
            </p>

            {/* Dynamic Contact Details */}
            <div className="space-y-2 text-xs text-slate-600 pt-2 font-mono">
              <div className="flex items-center space-x-2.5">
                <Phone className="w-3.5 h-3.5 text-cyan-700 shrink-0" />
                <span>{contact.phone || '+91 90000 00000'}</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Mail className="w-3.5 h-3.5 text-cyan-700 shrink-0" />
                <span>{contact.email || 'support@bigchamp.in'}</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-700 shrink-0" />
                <span>{contact.address || 'BIGCHAMP Sports Arena, India'}</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3 pt-2">
              {social.instagram && (
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-[#18384e] transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {social.youtube && (
                <a
                  href={social.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-[#18384e] transition-colors"
                  aria-label="YouTube"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              {social.facebook && (
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-[#18384e] transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {social.twitter && (
                <a
                  href={social.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-[#18384e] transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Shop Disciplines */}
          <div>
            <h4 className="text-[#18384e] text-xs font-mono font-bold tracking-widest uppercase mb-4">
              Shop Categories
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <Link to="/store" className="hover:text-[#18384e] transition-colors">
                  All Sports Equipment
                </Link>
              </li>
              <li>
                <Link to="/store?category=GEARS" className="hover:text-[#18384e] transition-colors">
                  Cricket Bats & Leather Balls
                </Link>
              </li>
              <li>
                <Link to="/store?category=APPAREL" className="hover:text-[#18384e] transition-colors">
                  Running Spikes & Footwear
                </Link>
              </li>
              <li>
                <Link to="/store?category=APPAREL" className="hover:text-[#18384e] transition-colors">
                  Team Jerseys & Activewear
                </Link>
              </li>
              <li>
                <Link to="/store?category=FITNESS" className="hover:text-[#18384e] transition-colors">
                  Gym & Recovery Mats
                </Link>
              </li>
              <li>
                <Link to="/offers" className="text-cyan-700 font-bold hover:underline">
                  Clearance Deals (15% Off)
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-[#18384e] text-xs font-mono font-bold tracking-widest uppercase mb-4">
              Customer Support
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <Link to="/orders" className="hover:text-[#18384e] transition-colors flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-cyan-700" />
                  <span>Track Order Shipment</span>
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-[#18384e] transition-colors">
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="hover:text-[#18384e] transition-colors">
                  7-Day Return Policy
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#18384e] transition-colors">
                  Contact Specialist Care
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#18384e] transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#18384e] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Corporate Hub Links */}
          <div>
            <h4 className="text-[#18384e] text-xs font-mono font-bold tracking-widest uppercase mb-4">
              BigChamp Platform
            </h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li>
                <Link to="/" className="text-cyan-700 font-bold hover:underline flex items-center gap-1">
                  <span>Main Brand Hub</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </li>
              <li>
                <Link to="/membership" className="hover:text-[#18384e] transition-colors">
                  VIP Athlete Pass
                </Link>
              </li>
              <li>
                <Link to="/cookey" className="hover:text-[#18384e] transition-colors">
                  Cookey Meal Prep
                </Link>
              </li>
              <li>
                <Link to="/dormitory" className="hover:text-[#18384e] transition-colors">
                  Athlete Dormitories
                </Link>
              </li>
              <li>
                <Link to="/physio" className="hover:text-[#18384e] transition-colors">
                  Sports Physiotherapy
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#18384e] transition-colors">
                  About BIGCHAMP
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom: Copyright & Legal */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-slate-500 gap-4 text-center sm:text-left">
          <div>
            &copy; {new Date().getFullYear()} BIGCHAMP Sports & Commerce. All rights reserved. English Willow & Match-Grade Equipment.
          </div>
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
            <Link to="/terms" className="hover:text-[#18384e]">Terms</Link>
            <Link to="/privacy" className="hover:text-[#18384e]">Privacy</Link>
            <Link to="/shipping-policy" className="hover:text-[#18384e]">Shipping</Link>
            <Link to="/refund-policy" className="hover:text-[#18384e]">Exchange</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default CinematicFooter;

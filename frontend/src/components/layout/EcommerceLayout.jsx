import React from 'react';
import { Outlet } from 'react-router-dom';
import EcommerceHeader from '../navigation/EcommerceHeader';
import EcommerceFooter from '../navigation/EcommerceFooter';
import { PromotionalPopupModal } from '../promotions/PromotionalPopupModal';
import { useLenisScroll } from '../../hooks/useLenisScroll';

export function EcommerceLayout() {
  // Butter-smooth inertial scrolling
  useLenisScroll();

  return (
    <div className="relative min-h-screen flex flex-col bg-[#02050b] text-slate-100 font-sans antialiased selection:bg-amber-500 selection:text-slate-950 overflow-x-hidden">
      {/* Clean Dark Athletic Ambient Vignette (Matching standard dark theme) */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(245, 158, 11, 0.06) 0%, transparent 55%), radial-gradient(circle at 50% 50%, transparent 40%, rgba(2, 5, 11, 0.6) 80%, rgba(1, 3, 8, 0.98) 100%)',
        }}
      />

      {/* Pure E-Commerce Shopping Header */}
      <EcommerceHeader />

      {/* Main E-Commerce Content Area with offset for header */}
      <main className="relative z-10 flex-1 flex flex-col pt-24 sm:pt-28">
        <Outlet />
      </main>

      {/* Pure E-Commerce Footer */}
      <div className="relative z-10">
        <EcommerceFooter />
      </div>

      <PromotionalPopupModal />
    </div>
  );
}

export default EcommerceLayout;


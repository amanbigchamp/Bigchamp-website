import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import StorefrontHeader from '../navigation/StorefrontHeader';
import StorefrontFooter from '../navigation/StorefrontFooter';
import { PromotionalPopupModal } from '../promotions/PromotionalPopupModal';
import { useLenisScroll } from '../../hooks/useLenisScroll';

export function PublicLayout() {
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  // Initialize butter-smooth inertial scroll for physics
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

      {/* Navigation Header with transparent overlay */}
      <StorefrontHeader />

      {/* Main Content Area */}
      <main className={`relative z-10 flex-1 flex flex-col ${isHomePage ? 'pt-0' : 'pt-28 sm:pt-32'}`}>
        <Outlet />
      </main>

      <div className="relative z-10">
        <StorefrontFooter />
      </div>

      <PromotionalPopupModal />
    </div>
  );
}

export default PublicLayout;

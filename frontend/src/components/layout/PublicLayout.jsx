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
    <div className="relative min-h-screen flex flex-col bg-[#f7f5ef] text-[#172d3f] font-sans antialiased selection:bg-[#f1e5dc] selection:text-[#172d3f] overflow-x-hidden">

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

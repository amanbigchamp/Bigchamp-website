import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import EcommerceHeader from '../navigation/EcommerceHeader';
import EcommerceFooter from '../navigation/EcommerceFooter';
import { PromotionalPopupModal } from '../promotions/PromotionalPopupModal';
import { useLenisScroll } from '../../hooks/useLenisScroll';

export function EcommerceLayout() {
  // Butter-smooth inertial scrolling
  useLenisScroll();
  const location = useLocation();
  const isProductDetail =
    location.pathname.startsWith('/store/') || location.pathname.startsWith('/products/');

  return (
    <div className="relative min-h-screen flex flex-col bg-[#f7f5ef] text-[#172d3f] font-sans antialiased selection:bg-[#f1e5dc] selection:text-[#172d3f] overflow-x-clip">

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

      {!isProductDetail && <PromotionalPopupModal />}
    </div>
  );
}

export default EcommerceLayout;


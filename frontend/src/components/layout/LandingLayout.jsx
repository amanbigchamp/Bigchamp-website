import React from 'react';
import { Outlet } from 'react-router-dom';
import LandingHeader from '../navigation/LandingHeader';
import LandingFooter from '../navigation/LandingFooter';
import { useLenisScroll } from '../../hooks/useLenisScroll';

export function LandingLayout() {
  useLenisScroll();

  return (
    <div className="relative min-h-screen flex flex-col bg-[#f7f5ef] text-[#172d3f] font-sans antialiased selection:bg-[#f1e5dc] selection:text-[#172d3f] overflow-x-hidden">

      {/* Corporate Landing Header */}
      <LandingHeader />

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col pt-24 sm:pt-28">
        <Outlet />
      </main>

      {/* Corporate Landing Footer */}
      <div className="relative z-10">
        <LandingFooter />
      </div>
    </div>
  );
}

export default LandingLayout;

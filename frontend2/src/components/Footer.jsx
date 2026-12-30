import React from 'react';

export function Footer({ onNavigate }) {
  const go = (e, path) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <footer className="border-t border-slate-100 bg-white py-10 px-5 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2.5">
          <img src="/images/bigchamp-wordmark.png" alt="Bigchamp" className="h-6 w-auto object-contain" />
          <span>· Sports Gear, Stays &amp; Medical</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="/" onClick={(e) => go(e, '/')} className="hover:text-[#18384E]">Overview</a>
          <a href="/shop" onClick={(e) => go(e, '/shop')} className="hover:text-[#18384E]">Store</a>
          <a href="/membership" onClick={(e) => go(e, '/membership')} className="hover:text-[#18384E]">Membership</a>
        </div>
        <div>&copy; {new Date().getFullYear()} Bigchamp</div>
      </div>
    </footer>
  );
}

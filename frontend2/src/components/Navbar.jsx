import React from 'react';
import { ShoppingBag } from 'lucide-react';

export function Navbar({ cartCount, onOpenCart }) {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <a href="#" className="flex items-center">
          <img src="/images/bigchamp-wordmark.png" alt="Bigchamp" className="h-8 sm:h-9 w-auto object-contain" />
        </a>

        {/* Clean Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <a href="#ecosystem" className="hover:text-[#18384E] transition-colors">Ecosystem</a>
          <a href="#products" className="hover:text-[#18384E] transition-colors">Gear Store</a>
          <a href="#community" className="hover:text-[#18384E] transition-colors">Who We Serve</a>
          <a href="#vip" className="hover:text-[#18384E] transition-colors">₹100 VIP Pass</a>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <a
            href="#vip"
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-[#18384E] hover:bg-[#214b68] text-white text-xs font-semibold transition-colors"
          >
            Join ₹100 VIP
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#18384E] transition-colors cursor-pointer"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D97862] text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

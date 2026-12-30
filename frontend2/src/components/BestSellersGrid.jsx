import React, { useState } from 'react';
import { ShoppingBag, Eye } from 'lucide-react';
import { PRODUCTS } from '../data/quantumData';

export default function BestSellersGrid({ onAddToCart, vipActive }) {
  const [selectedColors, setSelectedColors] = useState({});

  return (
    <section id="bestsellers" className="py-16 lg:py-24 bg-white">
      <div className="max-w-[1400px] mx-auto px-6">
        <h2 className="font-display text-3xl lg:text-4xl font-semibold text-center text-[#1a1a21] mb-10">
          Best seller
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {PRODUCTS.slice(0, 4).map((prod) => {
            const finalPrice = vipActive ? Math.round(prod.price * 0.85) : prod.price;
            const activeColor = selectedColors[prod.id] || prod.colors[0];

            return (
              <div
                key={prod.id}
                className="group rounded-2xl border border-gray-200 bg-white overflow-hidden flex flex-col justify-between hover:shadow-xl transition-shadow duration-300"
              >
                <div className="relative aspect-[4/4.2] bg-[#f5f5f7] overflow-hidden">
                  {prod.badge && (
                    <span
                      className={`absolute top-3 right-3 z-10 text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full ${prod.badgeColor}`}
                    >
                      {prod.badge}
                    </span>
                  )}
                  <img
                    src={prod.image}
                    alt={prod.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Hover Quick Add */}
                  <button
                    onClick={() => onAddToCart({ ...prod, price: finalPrice })}
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 bg-white text-[#1a1a21] text-xs font-semibold px-4 py-2 rounded-full shadow-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" /> Quick add
                  </button>
                </div>

                <div className="p-2.5 sm:p-4 text-center">
                  {/* Spec pills */}
                  <div className="hidden sm:flex items-center justify-center gap-1.5 mb-3 flex-wrap">
                    {prod.specs.map((sp) => (
                      <span
                        key={sp}
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#f5f5f7] text-[#1a1a21]"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>

                  <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-gray-400">
                    {prod.brand}
                  </p>
                  <h3 className="text-sm font-semibold text-[#1a1a21] mt-0.5">
                    {prod.title}
                  </h3>

                  <div className="flex items-center justify-center gap-2 mt-1">
                    {prod.compareAt && (
                      <span className="text-xs text-gray-400 line-through">
                        ₹{prod.compareAt.toLocaleString('en-IN')}
                      </span>
                    )}
                    <span className="text-sm font-bold text-[#1a1a21]">
                      ₹{finalPrice.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Color Swatches + Add button */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1.5">
                      {prod.colors.map((c) => (
                        <button
                          key={c}
                          onClick={() => setSelectedColors((s) => ({ ...s, [prod.id]: c }))}
                          aria-label="Select color"
                          className={`w-4 h-4 rounded-full border ${
                            activeColor === c ? 'ring-2 ring-offset-1 ring-[#1a1a21]' : 'border-gray-300'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                    </div>
                    <button
                      onClick={() => onAddToCart({ ...prod, price: finalPrice })}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1a1a21] hover:opacity-70 transition"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

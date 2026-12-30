import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SMART_ESSENTIALS } from '../data/quantumData';

export default function SmartEssentialsGrid() {
  return (
    <section className="py-12 lg:py-16 bg-white">
      <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        {SMART_ESSENTIALS.map((item) => (
          <a
            key={item.title}
            href="#bestsellers"
            className="group relative h-[400px] rounded-2xl overflow-hidden bg-[#111116] block"
          >
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7 text-center flex flex-col items-center">
              <h3 className="font-display text-2xl font-semibold text-white mb-1">
                {item.title}
              </h3>
              <p className="text-xs text-white/75 mb-4 max-w-xs">{item.subtitle}</p>
              <span className="inline-flex items-center gap-1.5 bg-white text-[#1a1a21] text-xs font-semibold px-4 py-2 rounded-full group-hover:bg-gray-100 transition">
                Shop now <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

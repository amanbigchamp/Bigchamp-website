import React from 'react';
import { ArrowLeft, ArrowUpRight, ShoppingBag } from 'lucide-react';
import { TRACK_COMPARISON, PRODUCTS } from '../data/quantumData';

const LOOKBOOK = [
  {
    title: 'Mint Breeze Court Edit',
    subtitle: 'AeroMint Runners + Mint Half-Zip Windbreaker',
    image: '/images/products/bc-look-mint-windbreaker.jpg',
    productId: 'bc-mint-windbreaker',
  },
  {
    title: '5 AM Defense Ground Edit',
    subtitle: 'Pro Half-Zip Track Jacket & Reflective Shorts',
    image: '/images/products/bc-look-black-runner.jpg',
    productId: 'bc-black-track-jacket',
  },
  {
    title: 'Studio Performance Set',
    subtitle: 'AeroFit Sports Bra & Compression Shorts',
    image: '/images/products/bc-athlete-sports-bra.jpg',
    productId: 'bc-oversized-tee',
  },
  {
    title: 'Street & Campus Crest',
    subtitle: 'Signature Wing Oversized Tee + White Cap',
    image: '/images/products/bc-tee-white-back.jpg',
    productId: 'bc-oversized-tee',
  },
];

export default function CollectionsPage({ onAddToCart, vipActive, onNavigate }) {
  const handleAddLook = (productId) => {
    const prod = PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];
    const price = vipActive ? Math.round(prod.price * 0.85) : prod.price;
    onAddToCart({ ...prod, price });
  };

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-[#0b0b0f] text-white py-14 lg:py-20">
        <div className="max-w-[1400px] mx-auto px-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white mb-4 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
          </button>
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400 mb-3">
            Curated Drops &amp; Community Tracks
          </span>
          <h1 className="font-display text-4xl lg:text-6xl font-semibold leading-tight max-w-2xl">
            Collections Built for Every Arena.
          </h1>
          <p className="text-sm sm:text-base text-gray-300 mt-3 max-w-xl">
            Explore lookbooks and specialized gear tracks tailored for tournament athletes, defense aspirants, and campus scholars.
          </p>
        </div>
      </section>

      {/* Lookbook Grid */}
      <section className="max-w-[1400px] mx-auto px-6 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-semibold text-[#1a1a21]">
              Bigchamp Lookbook
            </h2>
            <p className="text-sm text-gray-500 mt-1">Signature fits worn on track, court, and campus.</p>
          </div>
          <button
            onClick={() => onNavigate('/shop')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1a1a21] hover:opacity-70"
          >
            View all products <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
          {LOOKBOOK.map((look) => (
            <div
              key={look.title}
              className="group relative rounded-2xl sm:rounded-3xl overflow-hidden h-[240px] sm:h-[420px] bg-[#14141a] text-white"
            >
              <img
                src={look.image}
                alt={look.title}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-6">
                <h3 className="font-display text-sm sm:text-xl font-semibold">{look.title}</h3>
                <p className="hidden sm:block text-xs text-gray-300 mt-1 mb-4">{look.subtitle}</p>
                <button
                  onClick={() => handleAddLook(look.productId)}
                  className="mt-2 sm:mt-0 inline-flex items-center gap-1.5 sm:gap-2 bg-white text-[#1a1a21] text-[11px] sm:text-xs font-semibold px-3 py-1.5 sm:px-4 sm:py-2 rounded-full hover:bg-gray-100 transition"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Shop Look
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Community Tracks */}
      <section className="bg-[#f8f9fb] py-14 border-t border-gray-100">
        <div className="max-w-[1400px] mx-auto px-6">
          <h2 className="font-display text-3xl font-semibold text-[#1a1a21] mb-8">
            3 Specialized Ecosystem Tracks
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TRACK_COMPARISON.map((t) => (
              <div key={t.id} className="rounded-3xl bg-white border border-gray-100 overflow-hidden shadow-sm">
                <div className="h-56 overflow-hidden">
                  <img src={t.image} alt={t.title} className="w-full h-full object-cover object-top" />
                </div>
                <div className="p-6">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                    {t.price}
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-[#1a1a21] mt-1">{t.title}</h3>
                  <p className="text-xs text-gray-500 mb-4">{t.subtitle}</p>
                  <div className="space-y-2.5 border-t border-gray-100 pt-4">
                    {t.rows.map(([k, v]) => (
                      <div key={k} className="flex justify-between text-xs">
                        <span className="text-gray-500">{k}</span>
                        <span className="font-semibold text-[#1a1a21]">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

import React, { useState } from 'react';
import { Copy, Check, ShieldCheck, Truck, RotateCcw, Store, Minus, Plus } from 'lucide-react';

const GALLERY = [
  '/images/products/bc-tee-white-front.jpg',
  '/images/products/bc-tee-white-back.jpg',
  '/images/products/bc-cap-white.jpg',
  '/images/products/bc-sneaker-white.jpg',
];

const SIZES = ['S', 'M', 'L', 'XL'];

export default function FeaturedProductShowcase({ onAddToCart, vipActive }) {
  const [activeImg, setActiveImg] = useState(0);
  const [size, setSize] = useState('M');
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);

  const basePrice = 1199;
  const finalPrice = vipActive ? Math.round(basePrice * 0.85) : basePrice;

  const handleCopy = () => {
    navigator.clipboard?.writeText('BIGCHAMP15');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="featured-product" className="py-16 lg:py-24 bg-white">
      <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-1 flex lg:flex-col gap-3 order-2 lg:order-1 overflow-x-auto no-scrollbar">
          {GALLERY.map((src, i) => (
            <button
              key={src}
              onClick={() => setActiveImg(i)}
              className={`w-16 h-16 lg:w-20 lg:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                activeImg === i ? 'border-[#1a1a21]' : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={src} alt="Pillar preview" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2 lg:sticky lg:top-24">
          <div className="aspect-square rounded-3xl bg-[#f5f5f7] overflow-hidden border border-gray-100">
            <img
              src={GALLERY[activeImg]}
              alt="Bigchamp Signature Wing Oversized Tee"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>
        </div>

        <div className="lg:col-span-5 order-3 space-y-5">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-gray-400">
              BIGCHAMP APPAREL • 240 GSM COTTON
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#1a1a21] mt-1">
              Signature Wing Oversized Tee
            </h2>
            <div className="flex items-center gap-3 mt-2">
              <span className="font-display text-2xl font-bold text-[#1a1a21]">
                ₹{finalPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-sm text-gray-400 line-through">₹1,499</span>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                {vipActive ? 'VIP 15% Applied' : 'VIP 15% Off Eligible'}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-3 leading-relaxed">
              Heavyweight 240 GSM combed cotton drop-shoulder tee featuring the minimal front chest crest and bold Bigchamp winged back print — built for training, travel, and everyday wear.
            </p>
          </div>

          {/* Clean Member Code Box */}
          <div className="rounded-2xl bg-[#18181f] text-white p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">VIP Member privilege code</p>
              <p className="text-xs text-white/60">Use at checkout for instant 15% savings</p>
            </div>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-2 text-xs font-mono bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-full border border-white/15 transition shrink-0"
            >
              BIGCHAMP15
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">
              Select size: <span className="text-[#1a1a21] font-semibold">{size}</span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                    size === s
                      ? 'bg-[#1a1a21] text-white border-[#1a1a21]'
                      : 'bg-white text-[#1a1a21] border-gray-200 hover:border-gray-400'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <div className="flex items-center border border-gray-200 rounded-full px-3 py-2.5 gap-4">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease">
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-sm font-semibold w-4 text-center">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} aria-label="Increase">
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              onClick={(e) =>
                onAddToCart(
                  {
                    id: `bc-signature-wing-tee`,
                    title: `Signature Wing Oversized Tee (${size})`,
                    brand: 'APPAREL',
                    price: finalPrice,
                    image: GALLERY[activeImg],
                    qty,
                  },
                  e.currentTarget
                )
              }
              className="flex-1 bg-[#1a1a21] hover:bg-black text-white font-semibold text-sm py-3.5 rounded-full transition"
            >
              Add to Bag • ₹{(finalPrice * qty).toLocaleString('en-IN')}
            </button>
          </div>

          <div className="rounded-xl bg-[#f5f5f7] p-4 flex items-start gap-3">
            <Store className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-semibold text-[#1a1a21]">
                Same-Day Dispatch Across India
              </p>
              <p className="text-gray-500 mt-0.5">
                Pairs cleanly with Bigchamp White Crest Cap &amp; Apex Court Sneakers
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-medium text-gray-600">
            <div className="flex items-center gap-1.5 bg-[#f5f5f7] rounded-lg px-2.5 py-2">
              <Truck className="w-3.5 h-3.5" /> Free shipping
            </div>
            <div className="flex items-center gap-1.5 bg-[#f5f5f7] rounded-lg px-2.5 py-2">
              <RotateCcw className="w-3.5 h-3.5" /> 14-day returns
            </div>
            <div className="flex items-center gap-1.5 bg-[#f5f5f7] rounded-lg px-2.5 py-2">
              <ShieldCheck className="w-3.5 h-3.5" /> 240 GSM Cotton
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

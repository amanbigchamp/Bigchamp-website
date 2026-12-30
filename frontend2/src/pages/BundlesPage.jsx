import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Tag,
  Copy,
  Check,
  Truck,
  Loader2,
} from 'lucide-react';
import BundleBuilder from '../components/BundleBuilder';

export default function BundlesPage({ onAddBundle, onNavigate }) {
  const [offers, setOffers] = useState({ coupons: [], shipping: null });
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/v1/promotions/offers').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/v1/products?limit=100').then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([offerData, prodData]) => {
        if (!active) return;
        if (offerData) {
          setOffers({
            coupons: Array.isArray(offerData.coupons) ? offerData.coupons : [],
            shipping: offerData.shipping || null,
          });
        }
        const normalized = (Array.isArray(prodData) ? prodData : [])
          .filter((p) => (p.stock ?? 0) > 0)
          .map((p) => ({
            id: p._id || p.slug,
            brand: (p.category || 'GEAR').toUpperCase(),
            title: p.name,
            price: Math.round((p.price_paise || 0) / 100),
            image: (Array.isArray(p.images) && p.images[0]) || '/images/products/bc-sneaker-white.jpg',
            specs: [
              (p.sport || 'general').toUpperCase(),
              p.featured ? 'FEATURED' : 'IN STOCK',
            ],
          }));
        setProducts(normalized);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 1800);
  };

  return (
    <div className="min-h-[80vh] bg-white">
      <section className="bg-gradient-to-br from-[#18181f] to-[#0b0b0f] text-white py-10 lg:py-14">
        <div className="max-w-[1400px] mx-auto px-6">
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white mb-3 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
          </button>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/10 px-3.5 py-1.5 rounded-full text-emerald-300 mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Live Admin Offers &amp; Custom Bundles
              </span>
              <h1 className="font-display text-3xl lg:text-5xl font-semibold">
                Active Offers &amp; Bundle Builder
              </h1>
              <p className="text-sm sm:text-base text-gray-300 mt-2 max-w-xl">
                Copy live coupon codes from Bigchamp Admin or pick any 3 items below to unlock 15% OFF automatically.
              </p>
            </div>
            {offers.shipping && (
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-2.5 rounded-full text-xs font-semibold text-emerald-200 shrink-0">
                <Truck className="w-4 h-4" />
                Free delivery above ₹{offers.shipping.free_delivery_threshold_rupees?.toLocaleString('en-IN')}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Live Admin Offers & Coupons */}
      <section className="max-w-[1400px] mx-auto px-6 pt-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-2xl font-semibold text-[#1a1a21]">
            Live Admin Offers &amp; Promo Codes
          </h2>
          <span className="text-xs font-medium text-gray-500">
            {loading ? 'Loading...' : `${offers.coupons.length} active offer(s)`}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-10 text-sm text-gray-500">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading live offers from Admin Panel...
          </div>
        ) : offers.coupons.length === 0 ? (
          <div className="rounded-3xl border border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
            No active promo coupons right now. Build a 3-item bundle below for 15% OFF!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {offers.coupons.map((c) => {
              const isCopied = copiedCode === c.code;
              return (
                <div
                  key={c.id || c.code}
                  className="rounded-3xl border border-gray-200 bg-[#fafafa] p-6 flex flex-col justify-between hover:shadow-md transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                        <Tag className="w-3 h-3" /> {c.discount_display}
                      </span>
                      {c.min_order_rupees > 0 && (
                        <span className="text-[11px] font-medium text-gray-500">
                          Min order ₹{c.min_order_rupees.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#1a1a21]">
                      {c.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                      {c.description}
                    </p>
                    {c.applicable_categories?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {c.applicable_categories.map((cat) => (
                          <span
                            key={cat}
                            className="text-[10px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600"
                          >
                            {cat}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2">
                    <code className="font-mono text-sm font-bold tracking-wider text-[#1a1a21] bg-white px-3 py-1.5 rounded-xl border border-dashed border-gray-300">
                      {c.code}
                    </code>
                    <button
                      onClick={() => handleCopy(c.code)}
                      className="inline-flex items-center gap-1.5 bg-[#1a1a21] hover:bg-black text-white text-xs font-semibold px-4 py-2 rounded-full transition"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Code
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Bundle Builder with Live Admin Products */}
      <BundleBuilder onAddBundle={onAddBundle} products={products} />
    </div>
  );
}

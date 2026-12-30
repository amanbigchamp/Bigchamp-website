import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Truck,
  RotateCcw,
  CheckCircle2,
  Minus,
  Plus,
  Sparkles,
  Package,
  ChevronRight,
} from 'lucide-react';

function normalizeProduct(p) {
  if (!p) return null;
  const price = Math.round((p.price_paise || 0) / 100);
  const memberPrice = p.member_price_paise
    ? Math.round(p.member_price_paise / 100)
    : Math.round(price * 0.85);
  const compareAtPrice = p.compare_at_price_paise
    ? Math.round(p.compare_at_price_paise / 100)
    : null;
  const images =
    Array.isArray(p.images) && p.images.length > 0
      ? p.images
      : ['/images/products/bc-sneaker-white.jpg'];

  return {
    id: p._id || p.slug,
    slug: p.slug || p._id,
    title: p.name || 'Bigchamp Product',
    subtitle: p.subtitle || '',
    brand: p.brand || 'BIGCHAMP',
    description: p.description || '',
    category: (p.category || 'GENERAL').toUpperCase(),
    sport: (p.sport || 'general').toLowerCase(),
    sku: p.sku || '',
    price,
    memberPrice,
    compareAtPrice,
    stock: typeof p.stock === 'number' ? p.stock : 0,
    images,
    image: images[0],
    sizes: Array.isArray(p.sizes) ? p.sizes : [],
    colors: Array.isArray(p.colors) ? p.colors : [],
    highlights: Array.isArray(p.highlights) ? p.highlights : [],
    specifications:
      p.specifications && typeof p.specifications === 'object' ? p.specifications : {},
    shippingInfo:
      p.shipping_info ||
      'Free pan-India dispatch within 24 hours. 7-day easy replacement.',
    featured: Boolean(p.featured),
    isCookey: Boolean(p.is_cookey),
  };
}

export default function ProductDetailPage({
  productIdOrSlug,
  onAddToCart,
  onNavigate,
  vipActive,
}) {
  const [product, setProduct] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImg, setActiveImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError('');
      setActiveImg(0);
      setQty(1);
      try {
        const [prodRes, recRes] = await Promise.all([
          fetch(`/api/v1/products/${encodeURIComponent(productIdOrSlug)}`),
          fetch(`/api/v1/products/${encodeURIComponent(productIdOrSlug)}/recommended?limit=4`),
        ]);
        if (!prodRes.ok) {
          throw new Error(
            prodRes.status === 404
              ? 'Product not found or no longer available.'
              : `Failed to load product (${prodRes.status})`
          );
        }
        const rawProd = await prodRes.json();
        const rawRec = recRes.ok ? await recRes.json() : [];
        if (cancelled) return;

        const norm = normalizeProduct(rawProd);
        setProduct(norm);
        setSelectedSize(norm?.sizes?.[0] || '');
        setSelectedColor(norm?.colors?.[0] || '');
        setRecommended(
          (Array.isArray(rawRec) ? rawRec : []).map(normalizeProduct).filter(Boolean)
        );
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load product');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (productIdOrSlug) {
      load();
    }
    return () => {
      cancelled = true;
    };
  }, [productIdOrSlug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[1400px] mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div className="lg:col-span-6 aspect-square rounded-3xl bg-gray-100" />
          <div className="lg:col-span-6 space-y-5 pt-4">
            <div className="h-4 w-32 bg-gray-100 rounded" />
            <div className="h-10 w-3/4 bg-gray-100 rounded" />
            <div className="h-8 w-40 bg-gray-100 rounded" />
            <div className="h-24 w-full bg-gray-100 rounded-2xl" />
            <div className="h-12 w-full bg-gray-100 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[70vh] bg-white flex items-center justify-center px-6">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-3xl border border-gray-100 bg-gray-50">
          <Package className="w-10 h-10 text-gray-400 mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-[#1a1a21]">
            Product Not Found
          </h1>
          <p className="text-sm text-gray-500">{error || 'This item is unavailable.'}</p>
          <button
            onClick={() => onNavigate('/shop')}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1a1a21] text-white text-xs font-semibold hover:bg-black transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Store
          </button>
        </div>
      </div>
    );
  }

  const displayPrice = vipActive ? product.memberPrice : product.price;
  const strikePrice =
    product.compareAtPrice && product.compareAtPrice > displayPrice
      ? product.compareAtPrice
      : vipActive && product.memberPrice < product.price
      ? product.price
      : null;
  const discountPct =
    strikePrice && strikePrice > displayPrice
      ? Math.round(((strikePrice - displayPrice) / strikePrice) * 100)
      : 0;
  const outOfStock = product.stock <= 0;
  const specEntries = Object.entries(product.specifications || {});

  const buildCartPayload = () => {
    const variantParts = [selectedSize, selectedColor].filter(Boolean);
    const variantSuffix = variantParts.length ? ` (${variantParts.join(' / ')})` : '';
    return {
      id: product.id,
      title: `${product.title}${variantSuffix}`,
      brand: product.brand || product.category,
      price: displayPrice,
      image: product.image,
      size: selectedSize || undefined,
      color: selectedColor || undefined,
    };
  };

  const handleAdd = (sourceEl) => {
    if (outOfStock) return;
    for (let i = 0; i < qty; i += 1) {
      onAddToCart(buildCartPayload(), i === 0 ? sourceEl : null);
    }
  };

  const handleBuyNow = (sourceEl) => {
    if (outOfStock) return;
    handleAdd(sourceEl);
    onNavigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-white pb-24 lg:pb-0">
      {/* Breadcrumb */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
            <button
              onClick={() => onNavigate('/')}
              className="hover:text-[#1a1a21] transition"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
            <button
              onClick={() => onNavigate('/shop')}
              className="hover:text-[#1a1a21] transition"
            >
              Shop
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
            <span className="uppercase font-semibold text-gray-400">
              {product.category}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
            <span className="font-semibold text-[#1a1a21] line-clamp-1">
              {product.title}
            </span>
          </div>

          <button
            onClick={() => onNavigate('/shop')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-[#1a1a21] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Products
          </button>
        </div>
      </div>

      {/* Main Product Section */}
      <section className="max-w-[1400px] mx-auto px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Thumbnails */}
        {product.images.length > 1 && (
          <div className="lg:col-span-1 flex lg:flex-col gap-3 order-2 lg:order-1 overflow-x-auto no-scrollbar">
            {product.images.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                onClick={() => setActiveImg(idx)}
                className={`w-16 h-16 lg:w-20 lg:h-20 rounded-2xl overflow-hidden border-2 shrink-0 bg-[#f5f5f7] transition ${
                  activeImg === idx
                    ? 'border-[#1a1a21]'
                    : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={src}
                  alt={`${product.title} ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Main Image */}
        <div
          className={`${
            product.images.length > 1 ? 'lg:col-span-5' : 'lg:col-span-6'
          } order-1 lg:order-2 lg:sticky lg:top-24`}
        >
          <div className="relative aspect-square rounded-3xl bg-[#f5f5f7] overflow-hidden border border-gray-100">
            <img
              src={product.images[activeImg] || product.image}
              alt={product.title}
              className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              {product.featured && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#1a1a21] text-white">
                  Featured
                </span>
              )}
              {product.isCookey && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500 text-white">
                  Exclusive
                </span>
              )}
              {outOfStock && (
                <span className="text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-600 text-white">
                  Out of Stock
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 order-3 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-gray-400">
              <span>{product.brand}</span>
              <span>•</span>
              <span>{product.category}</span>
              {product.sport && product.sport !== 'general' && (
                <>
                  <span>•</span>
                  <span>{product.sport}</span>
                </>
              )}
              {product.sku && (
                <>
                  <span>•</span>
                  <span className="font-mono text-gray-400">SKU: {product.sku}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl lg:text-4xl font-semibold text-[#1a1a21] mt-2 leading-tight">
              {product.title}
            </h1>

            {product.subtitle && (
              <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                {product.subtitle}
              </p>
            )}

            {/* Price Row */}
            <div className="flex flex-wrap items-center gap-3 mt-4">
              <span className="font-display text-3xl font-bold text-[#1a1a21]">
                ₹{displayPrice.toLocaleString('en-IN')}
              </span>
              {strikePrice && (
                <span className="text-base text-gray-400 line-through">
                  ₹{strikePrice.toLocaleString('en-IN')}
                </span>
              )}
              {discountPct > 0 && (
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  {discountPct}% OFF
                </span>
              )}
              {vipActive ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-[#1a1a21] text-white">
                  <Sparkles className="w-3 h-3 text-emerald-400" /> Member Price Applied
                </span>
              ) : (
                product.memberPrice < product.price && (
                  <button
                    onClick={() => onNavigate('/membership')}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition"
                  >
                    <Sparkles className="w-3 h-3" /> Member Price: ₹
                    {product.memberPrice.toLocaleString('en-IN')}
                  </button>
                )
              )}
            </div>

            {/* Stock Pill */}
            <div className="mt-3">
              {outOfStock ? (
                <span className="text-xs font-semibold text-rose-600">
                  Currently out of stock
                </span>
              ) : product.stock <= 5 ? (
                <span className="text-xs font-semibold text-amber-600">
                  Hurry — only {product.stock} left in stock
                </span>
              ) : (
                <span className="text-xs font-semibold text-emerald-700">
                  In Stock ({product.stock} units ready to ship)
                </span>
              )}
            </div>
          </div>

          {/* Size Selector */}
          {product.sizes.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">
                Select Size:{' '}
                <span className="text-[#1a1a21] font-bold">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                      selectedSize === s
                        ? 'bg-[#1a1a21] text-white border-[#1a1a21]'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-[#1a1a21]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selector */}
          {product.colors.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">
                Select Color:{' '}
                <span className="text-[#1a1a21] font-bold">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                      selectedColor === c
                        ? 'bg-[#1a1a21] text-white border-[#1a1a21]'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-[#1a1a21]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center gap-3 border border-gray-200 rounded-full px-4 py-2.5 bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="text-gray-600 hover:text-[#1a1a21]"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-bold min-w-[20px] text-center">{qty}</span>
              <button
                type="button"
                disabled={outOfStock || qty >= product.stock}
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                className="text-gray-600 hover:text-[#1a1a21] disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={(e) => handleAdd(e.currentTarget)}
              className="flex-1 min-w-[160px] py-3.5 px-6 rounded-full bg-[#1a1a21] hover:bg-black text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-4 h-4" />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>

            <button
              type="button"
              disabled={outOfStock}
              onClick={(e) => handleBuyNow(e.currentTarget)}
              className="py-3.5 px-6 rounded-full border border-[#1a1a21] text-[#1a1a21] hover:bg-gray-50 text-sm font-semibold inline-flex items-center justify-center gap-2 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Zap className="w-4 h-4" /> Buy Now
            </button>
          </div>

          {/* Description */}
          {product.description && (
            <div className="pt-4 border-t border-gray-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Product Overview
              </h2>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          {/* Key Highlights */}
          {product.highlights.length > 0 && (
            <div className="pt-4 border-t border-gray-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                Key Highlights
              </h2>
              <ul className="space-y-2">
                {product.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Specifications Table */}
          {specEntries.length > 0 && (
            <div className="pt-4 border-t border-gray-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                Specifications
              </h2>
              <div className="rounded-2xl border border-gray-100 divide-y divide-gray-100 overflow-hidden bg-gray-50/50">
                {specEntries.map(([k, v]) => (
                  <div
                    key={k}
                    className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs"
                  >
                    <span className="text-gray-500 font-medium">{k}</span>
                    <span className="text-[#1a1a21] font-semibold text-right">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Trust & Shipping Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-gray-100">
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#1a1a21] shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold text-[#1a1a21]">Fast Dispatch</p>
                <p className="text-gray-500 mt-0.5">{product.shippingInfo}</p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold text-[#1a1a21]">100% Authentic</p>
                <p className="text-gray-500 mt-0.5">Official Bigchamp quality guarantee</p>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-100 flex items-start gap-2.5">
              <RotateCcw className="w-4 h-4 text-[#1a1a21] shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold text-[#1a1a21]">Easy Returns</p>
                <p className="text-gray-500 mt-0.5">7-day hassle-free size exchange</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Products */}
      {recommended.length > 0 && (
        <section className="border-t border-gray-100 bg-[#fafafa] py-14">
          <div className="max-w-[1400px] mx-auto px-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
                  Picked For You
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1a1a21] mt-1">
                  Recommended Products
                </h2>
              </div>
              <button
                onClick={() => onNavigate('/shop')}
                className="text-xs font-semibold px-4 py-2 rounded-full border border-gray-200 bg-white hover:border-[#1a1a21] transition"
              >
                View All →
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
              {recommended.map((rec) => {
                const recPrice = vipActive ? rec.memberPrice : rec.price;
                return (
                  <div
                    key={rec.id}
                    onClick={() => onNavigate(`/product/${rec.slug || rec.id}`)}
                    className="group cursor-pointer rounded-2xl sm:rounded-3xl border border-gray-100 bg-white overflow-hidden hover:shadow-lg transition flex flex-col"
                  >
                    <div className="relative h-36 sm:h-56 bg-[#f5f5f7] overflow-hidden">
                      <img
                        src={rec.image}
                        alt={rec.title}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                      />
                    </div>
                    <div className="p-2.5 sm:p-5 flex-1 flex flex-col">
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-gray-400 truncate">
                        {rec.category} • {rec.sport}
                      </span>
                      <h3 className="font-display text-xs sm:text-base font-semibold text-[#1a1a21] mt-1 line-clamp-2 sm:line-clamp-1 group-hover:underline">
                        {rec.title}
                      </h3>
                      <div className="mt-auto pt-2 sm:pt-3 flex items-center justify-between">
                        <span className="font-display text-sm sm:text-base font-bold text-[#1a1a21]">
                          ₹{recPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="text-[11px] sm:text-xs font-semibold text-gray-500 group-hover:text-[#1a1a21]">
                          View →
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
      {/* Sticky Mobile Purchase Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 safe-bottom flex items-center justify-between gap-3 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
        <div className="min-w-0">
          <p className="text-[11px] text-gray-500 truncate">{product.title}</p>
          <p className="font-display text-lg font-bold text-[#1a1a21]">
            ₹{displayPrice.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={outOfStock}
            onClick={(e) => handleAdd(e.currentTarget)}
            className="px-4 py-2.5 rounded-full bg-[#1a1a21] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {outOfStock ? 'Sold Out' : 'Add'}
          </button>
          <button
            type="button"
            disabled={outOfStock}
            onClick={(e) => handleBuyNow(e.currentTarget)}
            className="px-4 py-2.5 rounded-full border border-[#1a1a21] text-[#1a1a21] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40"
          >
            <Zap className="w-3.5 h-3.5" /> Buy
          </button>
        </div>
      </div>
    </div>
  );
}

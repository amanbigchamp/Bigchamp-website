import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  ShoppingBag,
  Sparkles,
  ArrowLeft,
  SlidersHorizontal,
  X,
  RotateCcw,
  Plus,
  Minus,
} from 'lucide-react';

const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-1000', label: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1000-2500', label: '₹1,000 – ₹2,500', min: 1000, max: 2500 },
  { id: '2500-5000', label: '₹2,500 – ₹5,000', min: 2501, max: 5000 },
  { id: '5000-plus', label: '₹5,000+', min: 5001, max: Infinity },
];

export default function ShopPage({
  onAddToCart,
  onUpdateQty,
  cart = [],
  vipActive,
  onNavigate,
}) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedSport, setSelectedSport] = useState('ALL');
  const [priceRangeId, setPriceRangeId] = useState('all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const fetchCatalog = async () => {
    setLoading(true);
    setError(null);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/v1/products?limit=100'),
        fetch('/api/v1/categories'),
      ]);
      if (!prodRes.ok) throw new Error(`Products API error (${prodRes.status})`);
      const prodData = await prodRes.json();
      const catData = catRes.ok ? await catRes.json() : [];

      const normalized = (Array.isArray(prodData) ? prodData : []).map((p) => {
        const price = Math.round((p.price_paise || 0) / 100);
        const memberPrice = p.member_price_paise
          ? Math.round(p.member_price_paise / 100)
          : Math.round(price * 0.85);
        return {
          id: p._id || p.slug,
          slug: p.slug,
          title: p.name,
          description: p.description || '',
          category: (p.category || 'GENERAL').toUpperCase(),
          sport: (p.sport || 'general').toLowerCase(),
          sku: p.sku || '',
          price,
          memberPrice,
          stock: typeof p.stock === 'number' ? p.stock : 0,
          images: Array.isArray(p.images) ? p.images : [],
          image: (Array.isArray(p.images) && p.images[0]) || '/images/products/bc-sneaker-white.jpg',
          featured: Boolean(p.featured),
          isCookey: Boolean(p.is_cookey),
        };
      });

      setProducts(normalized);
      setCategories(Array.isArray(catData) ? catData : []);
    } catch (err) {
      setError(err.message || 'Failed to load store catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  const sportsList = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      const s = p.sport || 'general';
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [products]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const filtered = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === priceRangeId) || PRICE_RANGES[0];
    const q = query.trim().toLowerCase();

    let list = products.filter((p) => {
      if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
      if (selectedSport !== 'ALL' && p.sport !== selectedSport) return false;
      const effectivePrice = vipActive ? p.memberPrice : p.price;
      if (effectivePrice < range.min || effectivePrice > range.max) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (featuredOnly && !p.featured) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !p.sport.toLowerCase().includes(q) &&
        !p.sku.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'featured') {
      list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return list;
  }, [
    products,
    selectedCategory,
    selectedSport,
    priceRangeId,
    inStockOnly,
    featuredOnly,
    query,
    sortBy,
    vipActive,
  ]);

  const hasActiveFilters =
    selectedCategory !== 'ALL' ||
    selectedSport !== 'ALL' ||
    priceRangeId !== 'all' ||
    inStockOnly ||
    featuredOnly ||
    query.trim() !== '';

  const clearAllFilters = () => {
    setSelectedCategory('ALL');
    setSelectedSport('ALL');
    setPriceRangeId('all');
    setInStockOnly(false);
    setFeaturedOnly(false);
    setQuery('');
  };

  const renderFilterSidebar = () => (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-[#1a1a21] flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </h2>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:underline"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      {/* Categories (from Admin Panel) */}
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-3">
          Categories
        </h3>
        <div className="space-y-1.5">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
              selectedCategory === 'ALL'
                ? 'bg-[#1a1a21] text-white'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <span>All Products</span>
            <span className="opacity-70">{products.length}</span>
          </button>
          {categories.map((cat) => {
            const catName = (cat.name || '').toUpperCase();
            const count = categoryCounts[catName] ?? cat.product_count ?? 0;
            const active = selectedCategory === catName;
            return (
              <button
                key={cat._id || catName}
                onClick={() => setSelectedCategory(catName)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition ${
                  active ? 'bg-[#1a1a21] text-white' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="capitalize">{catName.toLowerCase()}</span>
                <span className="opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sport Filter */}
      {sportsList.length > 0 && (
        <div>
          <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-3">
            Sport / Activity
          </h3>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedSport('ALL')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                selectedSport === 'ALL'
                  ? 'bg-[#1a1a21] text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            {sportsList.map((s) => (
              <button
                key={s.name}
                onClick={() => setSelectedSport(s.name)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition ${
                  selectedSport === s.name
                    ? 'bg-[#1a1a21] text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {s.name} ({s.count})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-3">
          Price Range
        </h3>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((r) => (
            <label
              key={r.id}
              className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-gray-50 text-xs text-gray-700"
            >
              <input
                type="radio"
                name="price-range"
                checked={priceRangeId === r.id}
                onChange={() => setPriceRangeId(r.id)}
                className="accent-[#1a1a21]"
              />
              <span>{r.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability & Highlights */}
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400 mb-3">
          Availability
        </h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-gray-50 text-xs text-gray-700">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#1a1a21] rounded"
            />
            <span>In Stock Only</span>
          </label>
          <label className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-gray-50 text-xs text-gray-700">
            <input
              type="checkbox"
              checked={featuredOnly}
              onChange={(e) => setFeaturedOnly(e.target.checked)}
              className="accent-[#1a1a21] rounded"
            />
            <span>Featured Products</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[80vh] bg-white">
      {/* Compact Sleek Store Header */}
      <section className="bg-gradient-to-r from-[#f6f8fb] via-white to-[#eef4f2] border-b border-gray-100 py-4 lg:py-5">
        <div className="max-w-[1400px] mx-auto px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-400">
              <button
                onClick={() => onNavigate('/')}
                className="inline-flex items-center gap-1 hover:text-[#1a1a21] transition"
              >
                <ArrowLeft className="w-3 h-3" /> Overview
              </button>
              <span>/</span>
              <span className="text-emerald-700 uppercase tracking-wider">Official Store</span>
            </div>
            <div className="flex items-baseline gap-3 flex-wrap">
              <h1 className="font-display text-2xl lg:text-3xl font-semibold text-[#1a1a21] tracking-tight">
                Shop All Products
              </h1>
              <span className="text-xs text-gray-500 hidden md:inline">
                • Gear, footwear, apparel &amp; stays synced with Bigchamp Admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!loading && (
              <span className="inline-flex items-center gap-1.5 bg-white border border-gray-200 text-[#1a1a21] text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {products.length} Live Items
              </span>
            )}
            {vipActive && (
              <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold px-3.5 py-1.5 rounded-full">
                <Sparkles className="w-3.5 h-3.5" /> VIP 15% Applied
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Main Layout: Sidebar + Product Grid */}
      <section className="max-w-[1400px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 rounded-3xl border border-gray-100 bg-[#fafafa] p-6">
            {renderFilterSidebar()}
          </aside>

          {/* Right Product Area */}
          <div className="lg:col-span-9">
            {/* Search & Sort Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-gray-200 text-xs font-semibold text-[#1a1a21]"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
                </button>
                <p className="text-xs font-medium text-gray-500">
                  {loading
                    ? 'Loading catalog...'
                    : `Showing ${filtered.length} of ${products.length} products`}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search name, SKU, sport..."
                    className="w-full pl-9 pr-4 py-2 rounded-full border border-gray-200 text-xs focus:outline-none focus:border-[#1a1a21]"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 rounded-full border border-gray-200 text-xs font-medium bg-white focus:outline-none focus:border-[#1a1a21]"
                >
                  <option value="featured">Featured First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Error State */}
            {error && (
              <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center mb-6">
                <p className="text-sm font-medium text-rose-700 mb-3">{error}</p>
                <button
                  onClick={fetchCatalog}
                  className="px-5 py-2 rounded-full bg-[#1a1a21] text-white text-xs font-semibold"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Loading Skeleton */}
            {loading ? (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl sm:rounded-3xl border border-gray-100 overflow-hidden animate-pulse"
                  >
                    <div className="h-40 sm:h-64 bg-gray-100" />
                    <div className="p-2.5 sm:p-5 space-y-2 sm:space-y-3">
                      <div className="h-2.5 w-16 sm:w-24 bg-gray-100 rounded" />
                      <div className="h-4 w-3/4 bg-gray-100 rounded" />
                      <div className="h-7 w-full bg-gray-100 rounded-full mt-2 sm:mt-4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20 bg-gray-50 rounded-3xl border border-gray-100">
                <p className="text-sm text-gray-500 mb-3">
                  No products matched your selected filters.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="text-xs font-semibold px-5 py-2.5 rounded-full bg-[#1a1a21] text-white"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-2.5 sm:gap-6">
                {filtered.map((prod) => {
                  const displayPrice = vipActive ? prod.memberPrice : prod.price;
                  const outOfStock = prod.stock <= 0;
                  const cartItem = cart.find((c) => c.id === prod.id);
                  const qtyInCart = cartItem ? cartItem.qty : 0;
                  return (
                    <div
                      key={prod.id}
                      className="group rounded-2xl sm:rounded-3xl border border-gray-100 bg-white overflow-hidden hover:shadow-xl transition flex flex-col"
                    >
                      <div
                        onClick={() => onNavigate(`/product/${prod.slug || prod.id}`)}
                        className="relative h-40 sm:h-64 bg-[#f5f5f7] overflow-hidden cursor-pointer"
                      >
                        <img
                          src={prod.image}
                          alt={prod.title}
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
                        />
                        {prod.images.length > 1 && (
                          <img
                            src={prod.images[1]}
                            alt={`${prod.title} alternate`}
                            className="absolute inset-0 w-full h-full object-cover object-top opacity-0 group-hover:opacity-100 transition duration-500"
                          />
                        )}
                        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-wrap gap-1">
                          {prod.featured && (
                            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-[#1a1a21] text-white">
                              Featured
                            </span>
                          )}
                          {prod.isCookey && (
                            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-amber-500 text-white">
                              Exclusive
                            </span>
                          )}
                          {outOfStock && (
                            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-rose-600 text-white">
                              Out of Stock
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-2.5 sm:p-5 flex-1 flex flex-col">
                        <div className="flex items-center justify-between gap-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          <span className="truncate">
                            {prod.category} • {prod.sport}
                          </span>
                          {prod.stock > 0 && (
                            <span className="hidden sm:inline text-emerald-600 shrink-0">{prod.stock} in stock</span>
                          )}
                        </div>

                        <h3
                          onClick={() => onNavigate(`/product/${prod.slug || prod.id}`)}
                          className="font-display text-xs sm:text-base font-semibold text-[#1a1a21] mt-1 line-clamp-2 sm:line-clamp-1 cursor-pointer hover:underline"
                        >
                          {prod.title}
                        </h3>

                        {prod.description && (
                          <p className="hidden sm:line-clamp-2 text-xs text-gray-500 mt-1">
                            {prod.description}
                          </p>
                        )}

                        <div className="mt-auto pt-2.5 sm:pt-4 flex items-center justify-between gap-1.5 border-t border-gray-100">
                          <div className="min-w-0">
                            <span className="font-display text-sm sm:text-lg font-bold text-[#1a1a21]">
                              ₹{displayPrice.toLocaleString('en-IN')}
                            </span>
                            {vipActive && prod.memberPrice < prod.price && (
                              <span className="hidden sm:inline text-xs text-gray-400 line-through ml-2">
                                ₹{prod.price.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                          {qtyInCart > 0 ? (
                            <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#1a1a21] text-white rounded-full px-2 py-1 sm:px-2.5 sm:py-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(prod.id, qtyInCart - 1)}
                                aria-label="Decrease quantity"
                                className="w-5 h-5 rounded-full hover:bg-white/20 flex items-center justify-center transition"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-[11px] sm:text-xs font-bold min-w-[14px] text-center">
                                {qtyInCart}
                              </span>
                              <button
                                type="button"
                                disabled={qtyInCart >= prod.stock}
                                onClick={(e) => onUpdateQty(prod.id, qtyInCart + 1, e.currentTarget)}
                                aria-label="Increase quantity"
                                className="w-5 h-5 rounded-full hover:bg-white/20 disabled:opacity-40 flex items-center justify-center transition"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              disabled={outOfStock}
                              onClick={(e) =>
                                onAddToCart(
                                  {
                                    id: prod.id,
                                    title: prod.title,
                                    brand: prod.category,
                                    price: displayPrice,
                                    image: prod.image,
                                  },
                                  e.currentTarget
                                )
                              }
                              className={`inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-full transition shrink-0 ${
                                outOfStock
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  : 'bg-[#1a1a21] hover:bg-black text-white'
                              }`}
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              {outOfStock ? 'Sold Out' : 'Add'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-6 shadow-2xl z-10">
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-gray-100"
              aria-label="Close filters"
            >
              <X className="w-4 h-4" />
            </button>
            {renderFilterSidebar()}
          </div>
        </div>
      )}
    </div>
  );
}

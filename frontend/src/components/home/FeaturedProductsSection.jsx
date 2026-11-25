import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Sparkles, Heart, Star, Check } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import api from '../../services/api';
import toast from 'react-hot-toast';

export function FeaturedProductsSection() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState([]);
  const [addingId, setAddingId] = useState(null);

  const { addItem } = useCartStore();

  useEffect(() => {
    // Load local wishlist
    try {
      const saved = JSON.parse(localStorage.getItem('bc_wishlist') || '[]');
      setWishlist(saved);
    } catch (e) {}

    let isMounted = true;
    api
      .get('/products?active=true&limit=8')
      .then((res) => {
        if (isMounted && Array.isArray(res.data)) {
          setProducts(res.data);
        }
      })
      .catch((err) => {
        console.error('Error fetching featured products:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleWishlist = (e, productId) => {
    e.preventDefault();
    e.stopPropagation();
    let updated;
    if (wishlist.includes(productId)) {
      updated = wishlist.filter((id) => id !== productId);
      toast.success('Removed from wishlist');
    } else {
      updated = [...wishlist, productId];
      toast.success('Saved to wishlist', { icon: '❤️' });
    }
    setWishlist(updated);
    try {
      localStorage.setItem('bc_wishlist', JSON.stringify(updated));
    } catch (e) {}
  };

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();

    setAddingId(product._id || product.id);
    addItem({
      _id: product._id || product.id,
      slug: product.slug,
      name: product.name,
      price_paise: product.price_paise,
      member_price_paise: product.member_price_paise,
      images: product.images || [],
      category: product.category,
      quantity: 1,
    });

    toast.success(`Added ${product.name} to cart!`, { icon: '🛍️' });

    setTimeout(() => {
      setAddingId(null);
    }, 600);
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#dedfd6] pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200/80 text-[#d97862] text-[10px] sm:text-xs font-mono font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-[#d97862]" />
            <span>Tournament Roster</span>
          </div>
          <h2 className="font-syne font-black text-2xl sm:text-3xl lg:text-4xl text-[#18384e] tracking-tight uppercase leading-tight">
            FEATURED <span className="text-[#2f7d94]">MATCH EQUIPMENT.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#667883] max-w-xl leading-relaxed">
            Match-tested tournament willow, high-velocity footwear, and precision training gear crafted for champions.
          </p>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#2f7d94] hover:text-[#18384e] uppercase tracking-widest group transition-colors"
        >
          <span>Explore Entire Catalog</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Product Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="bg-[#fffdf8] rounded-xl p-3 sm:p-4 border border-[#dedfd6] animate-pulse space-y-3">
              <div className="w-full aspect-square bg-[#e9e8df] rounded-lg" />
              <div className="h-4 bg-[#e9e8df] rounded w-3/4" />
              <div className="h-4 bg-[#e9e8df] rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {products.map((product) => {
            const pId = product._id || product.id;
            const price = (product.price_paise || 0) / 100;
            const compareAt = product.compare_at_price_paise
              ? product.compare_at_price_paise / 100
              : null;
            const memberPrice = product.member_price_paise
              ? product.member_price_paise / 100
              : null;
            const discount =
              compareAt && compareAt > price
                ? Math.round(((compareAt - price) / compareAt) * 100)
                : null;

            const isWishlisted = wishlist.includes(pId);
            const isAdding = addingId === pId;
            const primaryImage =
              product.images && product.images.length > 0
                ? product.images[0]
                : '/images/products/placeholder.jpg';

            return (
              <div
                key={pId}
                onClick={() => navigate(`/store/${product.slug || pId}`)}
                className="group bg-white border border-slate-200/90 hover:border-[#2f7d94]/50 rounded-2xl overflow-hidden p-2.5 sm:p-4 flex flex-col justify-between h-full transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1 relative cursor-pointer"
              >
                {/* Top: Wishlist & Badges */}
                <div className="relative w-full aspect-[4/3] bg-slate-50 rounded-xl overflow-hidden mb-2.5 sm:mb-4">
                  <img
                    src={primaryImage}
                    alt={product.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src =
                        'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=600&auto=format&fit=crop&q=60';
                    }}
                  />

                  {/* Discount & Category Badges */}
                  <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-col gap-1 sm:gap-1.5 z-10 pointer-events-none">
                    {discount && (
                      <span className="px-2 py-0.5 rounded-full bg-[#d97862] text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider shadow-sm">
                        {discount}% OFF
                      </span>
                    )}
                    <span className="hidden xs:inline-block px-2 py-0.5 rounded-full bg-white/95 border border-slate-200/90 text-[#18384e] text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-wider shadow-sm">
                      {product.category || 'GEAR'}
                    </span>
                  </div>

                  {/* Wishlist Button */}
                  <button
                    onClick={(e) => toggleWishlist(e, pId)}
                    className={`absolute top-2 right-2 sm:top-2.5 sm:right-2.5 p-1.5 sm:p-2 rounded-xl backdrop-blur-md transition-all z-20 cursor-pointer ${
                      isWishlisted
                        ? 'bg-rose-500 text-white'
                        : 'bg-black/50 text-slate-300 hover:text-white hover:bg-black/80'
                    }`}
                    aria-label="Save to Wishlist"
                  >
                    <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? 'fill-white' : ''}`} />
                  </button>
                </div>

                {/* Center: Info */}
                <div className="space-y-1 sm:space-y-2 flex-1">
                  <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-[#2f7d94] font-semibold">
                    <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-[#d97862] text-[#d97862]" />
                    <span className="text-[#18384e]">4.9</span>
                    <span className="text-slate-400 hidden xs:inline">&bull; Match Ready</span>
                  </div>

                  <Link
                    to={`/store/${product.slug || pId}`}
                    onClick={(e) => e.stopPropagation()}
                    className="block group-hover:text-[#2f7d94] transition-colors"
                  >
                    <h3 className="font-bold text-[#18384e] text-xs sm:text-base font-display leading-tight line-clamp-1 sm:line-clamp-2">
                      {product.name}
                    </h3>
                  </Link>

                  {/* Price Presentation */}
                  <div className="flex items-baseline gap-1.5 sm:gap-2 pt-0.5 sm:pt-1">
                    <span className="text-sm sm:text-xl font-black text-[#18384e] font-mono">
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                    {compareAt && compareAt > price && (
                      <span className="text-[10px] sm:text-xs line-through text-slate-500 font-mono">
                        ₹{compareAt.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>

                  {/* Member Savings Badge */}
                  {memberPrice && memberPrice < price && (
                    <div className="text-[10px] sm:text-[11px] text-[#d97862] font-semibold flex items-center gap-1">
                      <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#d97862] shrink-0" />
                      <span className="truncate">VIP: ₹{memberPrice.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </div>

                {/* Bottom: Working Add to Cart */}
                <div className="pt-2 sm:pt-4 mt-1 sm:mt-2 border-t border-slate-100 flex items-center gap-2">
                  <button
                    onClick={(e) => handleAddToCart(e, product)}
                    disabled={isAdding}
                    className="w-full py-2 sm:py-2.5 px-2 sm:px-4 rounded-xl bg-gradient-to-r from-[#d97862] to-[#c96853] hover:from-[#c96853] hover:to-[#b55845] text-white font-black text-[10px] sm:text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shadow-sm"
                  >
                    {isAdding ? (
                      <>
                        <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                        <span>Added</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Explore More Complete Products CTA */}
      <div className="flex justify-center pt-4">
        <Link
          to="/products"
          className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-[#18384e] hover:bg-[#204965] text-white font-syne font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-[#18384e]/20 transition-all hover:scale-[1.02] group"
        >
          <span>Explore More Products</span>
          <ArrowRight className="w-4 h-4 text-[#d97862] group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
}

export default FeaturedProductsSection;

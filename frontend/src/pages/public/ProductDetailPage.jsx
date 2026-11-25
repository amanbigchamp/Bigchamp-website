import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingBag,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  ChevronRight,
  AlertCircle,
  Loader2,
  Tag,
  Plus,
  Minus,
  Sparkles,
  AlertTriangle,
  MapPin,
  Clock,
  CheckCircle2,
  Zap,
} from 'lucide-react';
import api from '../../services/api';
import { useCartStore } from '../../store/cartStore';
import { useSettingsStore } from '../../store/settingsStore';
import { ProductCard } from '../../components/product/ProductCard';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCartStore();
  const { getBusinessRules, fetchSettings } = useSettingsStore();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  // Pincode Delivery Estimator State
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null); // { valid: bool, message: string }

  const rules = getBusinessRules();
  const freeShippingThreshold = Math.round((rules.free_delivery_threshold_paise || 50000) / 100);
  const cardFee = Math.round((rules.card_fee_paise || 10000) / 100);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    let isMounted = true;
    setLoading(true);
    setError(null);
    setSelectedImage(0);
    setQuantity(1);
    setPincodeStatus(null);

    api.get(`/products/${slug}`)
      .then((res) => {
        if (isMounted) {
          const data = res.data || res;
          setProduct(data);

          // Fetch recommended products (prioritize same category, fallback to other active products)
          api.get('/products?active=true&limit=20')
            .then((relRes) => {
              if (!isMounted || !Array.isArray(relRes.data)) return;
              const currentKey = data.slug || data._id || data.id;
              const others = relRes.data.filter((p) => (p.slug || p._id || p.id) !== currentKey);
              const sameCat = data?.category
                ? others.filter((p) => (p.category || '').toUpperCase() === data.category.toUpperCase())
                : [];
              const diffCat = data?.category
                ? others.filter((p) => (p.category || '').toUpperCase() !== data.category.toUpperCase())
                : others;
              setRelatedProducts([...sameCat, ...diffCat].slice(0, 4));
            })
            .catch(() => {});
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.response?.data?.detail || 'Product not found');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary-900 mx-auto" />
          <p className="text-sm text-slate-500 font-medium">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-8 max-w-lg mx-auto">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Product Not Found</h2>
          <p className="text-xs text-slate-500">
            {error || 'The product you are looking for does not exist or has been archived.'}
          </p>
          <div className="pt-2">
            <Link to="/store">
              <Button leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Return to Store Catalog
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const price = (product.price_paise || 0) / 100;
  const compareAtPrice = product.compare_at_price_paise
    ? product.compare_at_price_paise / 100
    : (product.mrp_paise ? product.mrp_paise / 100 : null);
  const discountPercent =
    compareAtPrice && compareAtPrice > price
      ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
      : null;
  const totalSavings = compareAtPrice && compareAtPrice > price ? compareAtPrice - price : 0;

  const memberPrice = product.member_price_paise ? product.member_price_paise / 100 : null;
  const memberSavings = memberPrice && memberPrice < price ? price - memberPrice : 0;

  // Real inventory evaluation
  const stock =
    product.stock !== undefined
      ? product.stock
      : (product.stock_quantity !== undefined ? product.stock_quantity : 999);
  const isOutOfStock = stock <= 0;
  const isLowStock = stock > 0 && stock <= 5;

  const images = product.images && product.images.length > 0 ? product.images : [];
  const primaryImage =
    images[selectedImage] ||
    'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=800&auto=format&fit=crop&q=80';

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error('This product is currently out of stock');
      return;
    }

    if (stock > 0 && quantity > stock) {
      toast.error(`Only ${stock} items available in stock`);
      return;
    }

    setIsAdding(true);
    addItem({
      _id: product._id,
      productId: product._id || product.slug,
      slug: product.slug,
      name: product.name,
      price_paise: product.price_paise,
      price: product.price_paise,
      member_price_paise: product.member_price_paise,
      images: product.images || [],
      category: product.category,
      qty: quantity,
      quantity,
    });

    toast.success(`Added ${quantity} × ${product.name} to cart!`, {
      icon: '🛍️',
      duration: 3000,
    });

    setTimeout(() => {
      setIsAdding(false);
    }, 600);
  };

  const handleCheckPincode = (e) => {
    e.preventDefault();
    const cleanPin = pincode.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setPincodeStatus({
        valid: false,
        message: 'Please enter a valid 6-digit Indian PIN code.',
      });
      return;
    }

    // Realistic delivery estimation
    setPincodeStatus({
      valid: true,
      pincode: cleanPin,
      message: `Standard Express Delivery to ${cleanPin}: Expected within 3-4 business days. Free shipping on orders above ₹${freeShippingThreshold}.`,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-28 sm:pb-16 space-y-12 text-[#18384e]">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 overflow-x-auto no-scrollbar">
        <Link to="/" className="hover:text-[#18384e] transition-colors shrink-0">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
        <Link to="/store" className="hover:text-[#18384e] transition-colors shrink-0">
          Store
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
        <Link to="/products" className="hover:text-[#18384e] transition-colors shrink-0">
          Products
        </Link>
        {product.category && (
          <>
            <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}`}
              className="hover:text-[#2f7d94] transition-colors shrink-0 uppercase"
            >
              {product.category}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
        <span className="text-[#18384e] font-bold truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main Product Showcase Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          {/* Main Large Image */}
          <div className="relative aspect-[4/3] sm:aspect-square bg-white rounded-3xl overflow-hidden border border-slate-200/90 shadow-sm flex items-center justify-center group">
            <img
              src={primaryImage}
              alt={product.name}
              className={`w-full h-full object-cover transition-transform duration-700 ${
                isOutOfStock ? 'grayscale opacity-75' : 'group-hover:scale-105'
              }`}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?w=800&auto=format&fit=crop&q=80';
              }}
            />

            {/* Badges Overlay */}
            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10 pointer-events-none">
              {product.featured && (
                <span className="bg-[#d97862] text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md">
                  Featured
                </span>
              )}
              {discountPercent && discountPercent > 0 && (
                <span className="bg-rose-600 text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md">
                  Save {discountPercent}%
                </span>
              )}
              {product.category && (
                <span className="bg-white/95 text-[#18384e] border border-slate-200 text-[11px] font-bold px-3 py-1 rounded-full shadow-md">
                  {product.category}
                </span>
              )}
            </div>

            {/* Out of Stock Banner Overlay */}
            {isOutOfStock && (
              <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] flex items-center justify-center p-4">
                <span className="bg-red-600 text-white font-black text-sm sm:text-base px-6 py-2.5 rounded-full uppercase tracking-wider shadow-xl">
                  Currently Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Thumbnails Row */}
          {images.length > 1 && (
            <div className="flex gap-2.5 sm:gap-3 overflow-x-auto pb-2 no-scrollbar">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer bg-white ${
                    selectedImage === idx
                      ? 'border-[#2f7d94] shadow-md ring-2 ring-[#2f7d94]/25'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                  aria-label={`View image thumbnail ${idx + 1}`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Pricing, Inventory & Purchase Form */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {product.sport && (
                <span className="px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200/80 text-[#2f7d94] text-[10px] font-mono font-bold uppercase tracking-widest">
                  {product.sport}
                </span>
              )}
              {product.sku && (
                <span className="text-[11px] font-mono text-slate-400">
                  SKU: {product.sku}
                </span>
              )}
            </div>

            <h1 className="font-syne font-black text-2xl sm:text-3xl lg:text-4xl text-[#18384e] uppercase tracking-tight leading-tight">
              {product.name}
            </h1>

            {product.description && (
              <p className="text-sm text-[#667883] leading-relaxed line-clamp-2">
                {product.description}
              </p>
            )}
          </div>

          {/* Pricing Box */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-sm space-y-3.5">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-black text-[#18384e] font-mono">
                ₹{price.toLocaleString('en-IN')}
              </span>
              {compareAtPrice && compareAtPrice > price && (
                <span className="text-lg text-slate-400 line-through font-mono font-medium">
                  ₹{compareAtPrice.toLocaleString('en-IN')}
                </span>
              )}
              {discountPercent && discountPercent > 0 && (
                <span className="text-xs font-black text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                  {discountPercent}% OFF
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500">All prices inclusive of applicable taxes.</p>

            {/* Member Savings Banner */}
            {memberPrice && memberSavings > 0 && (
              <div className="p-3 bg-rose-50/80 rounded-xl border border-rose-200/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#18384e]">
                  <Tag className="w-4 h-4 text-[#d97862] shrink-0" />
                  <span>VIP Member Price: ₹{memberPrice.toLocaleString('en-IN')}</span>
                </div>
                <span className="font-bold text-[#d97862]">
                  Save ₹{memberSavings.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            {/* Stock Availability */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-semibold">Availability:</span>
              {isOutOfStock ? (
                <span className="font-extrabold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> Out of Stock
                </span>
              ) : isLowStock ? (
                <span className="font-bold text-amber-700 flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4 text-amber-600" /> Only {stock} items left in stock
                </span>
              ) : (
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <Check className="w-4 h-4 text-emerald-600" /> In Stock & Ready to Dispatch
                </span>
              )}
            </div>
          </div>

          {/* Quantity & Add to Cart / Buy Now Controls */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500">Quantity:</span>
              <div className="flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden shadow-2xs">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1 || isOutOfStock}
                  className="p-2.5 text-[#18384e] hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center text-sm font-black font-mono text-[#18384e] select-none">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => (stock > 0 ? Math.min(stock, q + 1) : q + 1))}
                  disabled={isOutOfStock || (stock > 0 && quantity >= stock)}
                  className="p-2.5 text-[#18384e] hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {stock > 0 && quantity >= stock && (
                <span className="text-xs text-amber-600 font-medium">Max available quantity</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock || isAdding}
                className={`w-full py-3.5 px-6 rounded-full font-syne font-black text-xs sm:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                  isOutOfStock
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed shadow-none'
                    : isAdding
                    ? 'bg-emerald-600 text-white shadow-emerald-600/20'
                    : 'bg-gradient-to-r from-[#d97862] to-[#c96853] hover:from-[#c96853] hover:to-[#b55845] text-white shadow-[#d97862]/25 hover:scale-[1.01]'
                }`}
              >
                {isAdding ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>{isOutOfStock ? 'Unavailable' : `Add to Cart • ₹${(price * quantity).toLocaleString('en-IN')}`}</span>
                  </>
                )}
              </button>

              {!isOutOfStock && (
                <button
                  type="button"
                  onClick={() => {
                    handleAddToCart();
                    navigate('/cart');
                  }}
                  className="w-full py-3.5 px-6 rounded-full bg-[#18384e] hover:bg-[#204965] text-white font-syne font-black text-xs sm:text-sm uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.01]"
                >
                  <Zap className="w-4 h-4 text-[#d97862]" />
                  <span>Buy Now</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Pincode Delivery Estimator */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#18384e] uppercase tracking-wider">
              <MapPin className="w-4 h-4 text-[#2f7d94]" />
              <span>Check Delivery & Dispatch Time</span>
            </div>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                placeholder="Enter 6-digit Pincode"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#2f7d94] font-medium text-[#18384e]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#18384e] hover:bg-[#204965] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                Check
              </button>
            </form>

            {pincodeStatus && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                  pincodeStatus.valid
                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                    : 'bg-rose-50 text-rose-900 border border-rose-200'
                }`}
              >
                {pincodeStatus.valid ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <span className="leading-relaxed">{pincodeStatus.message}</span>
              </div>
            )}
          </div>

          {/* Digital Pass Upsell */}
          <div className="p-4 bg-gradient-to-r from-[#18384e] to-[#122838] text-white rounded-2xl shadow-md flex items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-[#d97862] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Save on this purchase</span>
              </div>
              <p className="text-xs text-slate-300">
                Get the BIGCHAMP Digital Pass (₹{cardFee}) for instant store discounts & rewards.
              </p>
            </div>
            <Link to="/membership" className="shrink-0">
              <span className="inline-flex items-center px-4 py-2 rounded-full bg-[#d97862] hover:bg-[#c96853] text-white font-bold text-xs uppercase tracking-wider transition-colors">
                Get Pass
              </span>
            </Link>
          </div>

          {/* Authentic Guarantees Box */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200/90 text-xs space-y-2.5 text-[#667883]">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-[#2f7d94] shrink-0" />
              <span>Free standard delivery on orders above ₹{freeShippingThreshold}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-[#2f7d94] shrink-0" />
              <span>7-Day Return & Size Replacement Policy</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#2f7d94] shrink-0" />
              <span>100% Genuine, match-grade verified sports equipment</span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Description & Specifications */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#2f7d94] block mb-1">
            Product Overview
          </span>
          <h2 className="font-syne font-black text-xl sm:text-2xl text-[#18384e] uppercase tracking-tight">
            DETAILS & <span className="text-[#2f7d94]">SPECIFICATIONS.</span>
          </h2>
        </div>

        <p className="text-sm sm:text-base text-[#667883] leading-relaxed max-w-4xl whitespace-pre-line">
          {product.description ||
            'Certified sports equipment engineered for athletic performance, durability, and tournament play.'}
        </p>

        {product.specifications && Object.keys(product.specifications).length > 0 && (
          <div className="pt-5 border-t border-slate-100">
            <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-500 mb-3">
              Technical Specifications
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div key={key} className="p-3.5 bg-slate-50/90 border border-slate-100 rounded-xl">
                  <span className="font-bold text-[#18384e] block capitalize mb-0.5">
                    {key.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[#667883]">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommended Products Section */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-8 pb-6 border-t border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#d97862] block mb-1">
                Complete Your Kit
              </span>
              <h3 className="font-syne font-black text-xl sm:text-2xl lg:text-3xl text-[#18384e] uppercase tracking-tight">
                RECOMMENDED <span className="text-[#2f7d94]">PRODUCTS.</span>
              </h3>
            </div>
            <Link
              to="/products"
              className="text-xs font-mono font-bold uppercase tracking-wider text-[#2f7d94] hover:text-[#18384e] flex items-center gap-1 transition-colors"
            >
              <span>View All Products</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {relatedProducts.map((relProduct) => (
              <ProductCard key={relProduct._id || relProduct.slug} product={relProduct} />
            ))}
          </div>
        </div>
      )}

      {/* Sticky Mobile Add to Cart Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 p-3 bg-white/95 backdrop-blur-xl border-t border-slate-200 md:hidden flex items-center justify-between gap-3 shadow-lg">
        <div className="min-w-0">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Total Price</div>
          <div className="text-base font-black text-[#18384e] truncate">
            ₹{(price * quantity).toLocaleString('en-IN')}
          </div>
        </div>
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAdding}
          className={`py-2.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
            isOutOfStock
              ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
              : isAdding
              ? 'bg-emerald-600 text-white'
              : 'bg-[#18384e] hover:bg-[#204965] text-white active:scale-95'
          }`}
        >
          {isOutOfStock ? (
            'Out of Stock'
          ) : isAdding ? (
            <>
              <Check className="w-4 h-4 text-white" />
              <span>Added!</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4 text-white" />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

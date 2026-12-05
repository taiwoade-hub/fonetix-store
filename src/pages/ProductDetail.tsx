import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart,
  Share2,
  Truck,
  ShieldCheck,
  RefreshCw,
  ChevronRight,
  Star,
  Plus,
  Minus,
  ShoppingCart,
  Zap,
  CheckCircle2,
} from 'lucide-react';
import { StoreLayout } from '../components/StoreLayout';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { useData } from '../context/DataContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice, getCategoryUrl, FREE_DELIVERY_THRESHOLD } from '../lib/format';
import { toast } from 'sonner';

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products } = useData();
  const product = products.find((p) => p.id === id);
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [stateForId, setStateForId] = useState<{ id?: string; qty: number; img: number }>({
    id,
    qty: 1,
    img: 0,
  });
  const [activeTab, setActiveTab] = useState<'specs' | 'delivery'>('specs');

  // Reset image/qty cleanly if route :id changed without useEffect
  const quantity = stateForId.id === id ? stateForId.qty : 1;
  const selectedImage = stateForId.id === id ? stateForId.img : 0;

  const setQuantity = (nextQty: number) =>
    setStateForId({ id, qty: nextQty, img: selectedImage });
  const setSelectedImage = (nextImg: number) =>
    setStateForId({ id, qty: quantity, img: nextImg });

  if (!product) {
    return (
      <StoreLayout>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-10 max-w-md mx-auto shadow-soft">
            <h1 className="text-xl font-bold text-slate-900 mb-2">Product not found</h1>
            <p className="text-sm text-slate-500 mb-6">
              This item may have been removed or is no longer available.
            </p>
            <Link
              to="/products"
              className="inline-flex items-center justify-center bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Browse Catalog
            </Link>
          </div>
        </main>
      </StoreLayout>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const images = product.images && product.images.length > 0 ? product.images : [product.image];
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  const savings =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice - product.price
      : 0;

  const handleAddToCart = () => {
    addToCart(product, quantity, true);
    toast.success(`${quantity} × ${product.name} added to cart`);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, false);
    navigate('/checkout');
  };

  const handleShare = async () => {
    const shareData = {
      title: `${product.name} — Phonetix`,
      text: `Check out ${product.name} for ${formatPrice(product.price)} on Phonetix`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success('Product link copied to clipboard');
      }
    } catch {
      // User dismissed share sheet
    }
  };

  const specEntries = Object.entries(product.specs || {}).filter(
    ([, value]) => value && value !== 'N/A'
  );

  return (
    <StoreLayout>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 mb-6 flex-wrap">
          <Link to="/" className="hover:text-blue-600 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <Link to={getCategoryUrl(product.category)} className="hover:text-blue-600 transition-colors">
            {product.category}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="text-slate-800 font-medium truncate max-w-[240px]">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 mb-12 items-start">
          {/* Left Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative bg-white rounded-3xl border border-slate-200/75 shadow-soft p-6 sm:p-10 aspect-square flex items-center justify-center overflow-hidden">
              {product.discount && (
                <span className="absolute top-4 left-4 z-10 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                  -{product.discount}% OFF
                </span>
              )}
              <motion.div
                key={images[selectedImage] || product.image}
                initial={{ opacity: 0.4, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="w-full h-full"
              >
                <SmartImage
                  src={images[selectedImage] || product.image}
                  alt={product.name}
                  priority
                  sizes="(max-width: 1024px) 92vw, 560px"
                  className="w-full h-full object-contain"
                />
              </motion.div>
            </div>

            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setSelectedImage(i)}
                    className={`w-20 h-20 rounded-2xl border-2 overflow-hidden bg-white p-2 transition-all ${
                      selectedImage === i
                        ? 'border-blue-600 shadow-sm'
                        : 'border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <SmartImage src={img} alt="" width={80} height={80} sizes="80px" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase Column */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="bg-white rounded-3xl border border-slate-200/75 shadow-soft p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                  {product.brand}
                </span>
                {product.isNew && (
                  <span className="text-xs font-semibold text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
                    New Arrival
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight mb-3">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 mb-5">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold text-slate-700">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-sm text-slate-400">({product.reviews} verified reviews)</span>
              </div>

              {/* Price Block */}
              <div className="bg-slate-50 rounded-2xl p-4 mb-5 border border-slate-100">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="tabular-price text-3xl font-extrabold text-slate-900">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="tabular-price text-base text-slate-400 line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>
                {savings > 0 && (
                  <p className="text-xs font-semibold text-green-600 mt-1">
                    You save {formatPrice(savings)} ({product.discount}% off)
                  </p>
                )}
              </div>

              <p className="text-slate-600 text-sm sm:text-[15px] leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Availability & Free Shipping */}
              <div className="flex flex-wrap items-center gap-4 mb-6 text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      product.stock > 5 ? 'bg-green-500' : 'bg-red-500 animate-pulse'
                    }`}
                  />
                  <span
                    className={`font-semibold ${
                      product.stock > 5 ? 'text-green-700' : 'text-red-600'
                    }`}
                  >
                    {product.stock > 5
                      ? `In Stock (${product.stock} units)`
                      : product.stock > 0
                      ? `Only ${product.stock} left — order soon`
                      : 'Out of Stock'}
                  </span>
                </div>
                {product.price >= FREE_DELIVERY_THRESHOLD && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Free Nationwide Delivery
                  </span>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-semibold text-slate-700">Quantity</span>
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-l-xl transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-bold tabular-price">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity(Math.min(product.stock || 1, quantity + 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-white rounded-r-xl transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleAddToCart}
                  className="flex-1 bg-blue-600 text-white py-3.5 px-5 rounded-xl font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={handleBuyNow}
                  className="flex-1 bg-slate-900 text-white py-3.5 px-5 rounded-xl font-semibold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Zap className="w-4 h-4" />
                  Buy Now
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const added = toggleWishlist(product.id);
                      toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
                    }}
                    aria-label="Toggle wishlist"
                    className={`w-12 h-12 sm:h-auto rounded-xl border flex items-center justify-center transition-colors ${
                      wishlisted
                        ? 'border-red-200 bg-red-50 text-red-500'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                    }`}
                  >
                    <Heart className={`w-5 h-5 ${wishlisted ? 'fill-red-500' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share product"
                    className="w-12 h-12 sm:h-auto rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 text-slate-500 transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2.5 pt-5 border-t border-slate-100">
                <div className="flex flex-col items-center gap-1.5 bg-slate-50/80 rounded-xl p-3 text-center">
                  <Truck className="w-4 h-4 text-blue-600" />
                  <span className="text-[11px] text-slate-600 font-semibold">Fast Delivery</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 bg-slate-50/80 rounded-xl p-3 text-center">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span className="text-[11px] text-slate-600 font-semibold">1 Yr Warranty</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 bg-slate-50/80 rounded-xl p-3 text-center">
                  <RefreshCw className="w-4 h-4 text-blue-600" />
                  <span className="text-[11px] text-slate-600 font-semibold">30-Day Returns</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications & Delivery Tabs */}
        <div className="bg-white rounded-3xl border border-slate-200/75 shadow-soft mb-12 overflow-hidden">
          <div className="flex border-b border-slate-100 px-2">
            <button
              type="button"
              onClick={() => setActiveTab('specs')}
              className={`px-5 py-4 text-sm font-semibold transition-colors relative ${
                activeTab === 'specs' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Technical Specifications
              {activeTab === 'specs' && (
                <span className="absolute bottom-0 inset-x-4 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('delivery')}
              className={`px-5 py-4 text-sm font-semibold transition-colors relative ${
                activeTab === 'delivery' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Delivery & Warranty
              {activeTab === 'delivery' && (
                <span className="absolute bottom-0 inset-x-4 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'specs' ? (
              specEntries.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {specEntries.map(([key, value]) => (
                    <div
                      key={key}
                      className="bg-slate-50/90 border border-slate-100 rounded-2xl p-4"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        {key}
                      </p>
                      <p className="text-sm font-bold text-slate-900">{value}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Standard manufacturer specifications apply. Contact support for full datasheet.
                </p>
              )
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="font-bold text-slate-900 mb-1">Nationwide Express Delivery</p>
                  <p className="text-slate-500">
                    Same-day delivery in Lagos & Abuja; 1–3 business days nationwide. Free on orders above ₦200,000.
                  </p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="font-bold text-slate-900 mb-1">Verified Warranty</p>
                  <p className="text-slate-500">
                    Every Phonetix device ships sealed and verified with manufacturer warranty coverage.
                  </p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <p className="font-bold text-slate-900 mb-1">30-Day Hassle-Free Returns</p>
                  <p className="text-slate-500">
                    Changed your mind or found an issue? Easy exchanges and refunds within 30 days.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-5">
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {relatedProducts.map((p, i) => (
                <ProductCard key={p.id} product={p} index={i} />
              ))}
            </div>
          </section>
        )}
      </main>
    </StoreLayout>
  );
}

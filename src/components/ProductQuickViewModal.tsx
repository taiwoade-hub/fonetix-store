import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Plus, Minus, ShoppingCart, Heart, ArrowRight, ShieldCheck, Truck } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { formatPrice, FREE_DELIVERY_THRESHOLD } from '../lib/format';
import { SmartImage } from './SmartImage';
import { toast } from 'sonner';

export function ProductQuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, isWishlisted, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    if (!quickViewProduct) return;
    queueMicrotask(() => {
      setQuantity(1);
      setSelectedImage(0);
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct, setQuickViewProduct]);

  const product = quickViewProduct;
  const images = product ? (product.images && product.images.length > 0 ? product.images : [product.image]) : [];
  const wishlisted = product ? isWishlisted(product.id) : false;

  const handleAdd = () => {
    if (!product) return;
    addToCart(product, quantity, true);
    setQuickViewProduct(null);
    toast.success(`${quantity} × ${product.name} added to cart`);
  };

  return (
    <AnimatePresence>
      {product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.name}`}
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setQuickViewProduct(null)}
            className="fixed inset-0 bg-slate-900/55 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden max-h-[90vh] flex flex-col"
          >
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 overflow-y-auto">
              {/* Left Gallery */}
              <div className="bg-slate-50 p-6 flex flex-col justify-between gap-4">
                <div className="aspect-square rounded-2xl bg-white border border-slate-100 p-4 flex items-center justify-center">
                  <SmartImage
                    src={images[selectedImage] || product.image}
                    alt={product.name}
                    priority
                    sizes="(max-width: 768px) 90vw, 380px"
                    className="w-full h-full object-contain"
                  />
                </div>
                {images.length > 1 && (
                  <div className="flex gap-2 justify-center">
                    {images.map((img, i) => (
                      <button
                        key={img + i}
                        type="button"
                        onClick={() => setSelectedImage(i)}
                        className={`w-14 h-14 rounded-xl bg-white border-2 p-1.5 transition-all ${
                          selectedImage === i
                            ? 'border-blue-600 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <SmartImage src={img} alt="" width={64} height={64} sizes="80px" className="w-full h-full object-contain" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Details */}
              <div className="p-6 flex flex-col">
                <div className="flex items-center gap-2 mb-2 pr-8">
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                    {product.brand}
                  </span>
                  {product.discount && (
                    <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full">
                      Save {product.discount}%
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-bold text-slate-900 leading-snug mb-2">
                  {product.name}
                </h2>

                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < Math.round(product.rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {product.rating.toFixed(1)} ({product.reviews} reviews)
                  </span>
                </div>

                <div className="flex items-baseline gap-2.5 mb-3">
                  <span className="tabular-price text-2xl font-extrabold text-slate-900">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="tabular-price text-sm text-slate-400 line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-3">
                  {product.description}
                </p>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 gap-2 mb-5">
                  {Object.entries(product.specs || {})
                    .filter(([, val]) => val && val !== 'N/A')
                    .slice(0, 4)
                    .map(([key, val]) => (
                      <div
                        key={key}
                        className="bg-slate-50 border border-slate-100 rounded-xl px-3 py-2"
                      >
                        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                          {key}
                        </p>
                        <p className="text-xs font-semibold text-slate-800 truncate">{val}</p>
                      </div>
                    ))}
                </div>

                {/* Quantity & Actions */}
                <div className="mt-auto space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          product.stock > 5 ? 'bg-green-500' : 'bg-red-500'
                        }`}
                      />
                      <span className="text-xs font-medium text-slate-600">
                        {product.stock > 0
                          ? `In stock (${product.stock} available)`
                          : 'Out of stock'}
                      </span>
                    </div>
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-l-xl transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold tabular-price">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-r-xl transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={product.stock <= 0}
                      onClick={handleAdd}
                      className="flex-1 bg-blue-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const added = toggleWishlist(product.id);
                        toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
                      }}
                      aria-label="Toggle wishlist"
                      className={`w-12 rounded-xl border flex items-center justify-center transition-colors ${
                        wishlisted
                          ? 'border-red-200 bg-red-50 text-red-500'
                          : 'border-slate-200 hover:bg-slate-50 text-slate-500'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${wishlisted ? 'fill-red-500' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      {product.price >= FREE_DELIVERY_THRESHOLD && (
                        <span className="inline-flex items-center gap-1 text-green-600 font-medium">
                          <Truck className="w-3.5 h-3.5" /> Free Delivery
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> Original Warranty
                      </span>
                    </div>
                    <Link
                      to={`/product/${product.id}`}
                      onClick={() => setQuickViewProduct(null)}
                      className="inline-flex items-center gap-1 text-blue-600 font-semibold hover:underline"
                    >
                      Full Details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

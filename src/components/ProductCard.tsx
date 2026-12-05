import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Plus, Minus, Star, Eye, Check, Flame, Sparkles } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice, getProductSpecsPreview } from '../lib/format';
import { prefetchImages } from '../lib/imagePrefetch';
import { SmartImage } from './SmartImage';
import { toast } from 'sonner';

interface ProductCardProps {
  product: Product;
  index?: number;
  showDealProgress?: boolean;
  priority?: boolean;
}

export function ProductCard({
  product,
  index = 0,
  showDealProgress = false,
  priority = false,
}: ProductCardProps) {
  const { items, addToCart, updateQuantity, setIsCartOpen } = useCart();
  const { isWishlisted, toggleWishlist, setQuickViewProduct } = useWishlist();
  const [justAdded, setJustAdded] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const specChips = getProductSpecsPreview(product);
  const isOutOfStock = product.stock <= 0;
  const cartItem = items.find((i) => i.product.id === product.id);
  const cartQty = cartItem?.quantity ?? 0;

  const handleQuickAdd = () => {
    if (isOutOfStock) return;
    addToCart(product, 1, false);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 900);
    if (cartQty === 0) {
      toast.success(`${product.name} added to cart`, {
        action: {
          label: 'View Cart',
          onClick: () => setIsCartOpen(true),
        },
      });
    }
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
  };

  const claimedPercent = showDealProgress
    ? Math.min(
        92,
        Math.max(
          38,
          Math.round(
            ((product.sold ?? 60) / ((product.sold ?? 60) + Math.max(product.stock, 5))) * 100
          )
        )
      )
    : 0;

  const handlePrefetchGallery = () => {
    prefetchImages([product.image, ...(product.images || [])], 'full');
  };

  return (
    <motion.article
      onMouseEnter={handlePrefetchGallery}
      onTouchStart={handlePrefetchGallery}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        delay: Math.min(index * 0.035, 0.22),
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col bg-white rounded-2xl border border-slate-200/75 shadow-soft hover:shadow-card hover:border-blue-200/80 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
    >
      {/* Image Stage */}
      <div className="relative aspect-square bg-gradient-to-b from-slate-50 to-slate-100/60 p-4 sm:p-5 overflow-hidden">
        {/* Top-left Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5 pointer-events-none max-w-[75%]">
          {product.isBlackFriday && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950 text-white text-[10px] font-bold tracking-wide uppercase shadow-sm border border-blue-500/40">
              <Sparkles className="w-2.5 h-2.5 text-blue-400" />
              Black Friday
            </span>
          )}
          {product.discount && product.discount > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-red-500 text-white text-[11px] font-bold tracking-tight shadow-sm">
              -{product.discount}%
            </span>
          )}
          {!product.isBlackFriday && product.isNew && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-semibold tracking-tight shadow-sm">
              New
            </span>
          )}
          {!product.isBlackFriday && !product.isNew && product.badge && !product.discount && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-900 text-white text-[11px] font-semibold tracking-tight shadow-sm">
              {product.badge}
            </span>
          )}
        </div>

        {/* Top-right Wishlist Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.84 }}
          onClick={handleWishlist}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute top-3 right-3 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors shadow-xs ${
            wishlisted
              ? 'bg-red-50/95 border-red-200 text-red-500'
              : 'bg-white/90 border-slate-200/80 text-slate-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50/70'
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-transform ${
              wishlisted ? 'fill-red-500 scale-105' : ''
            }`}
          />
        </motion.button>

        {/* Product Image Link */}
        <Link
          to={`/product/${product.id}`}
          aria-label={product.name}
          className="block w-full h-full focus:outline-none"
        >
          <SmartImage
            src={product.image}
            alt={product.name}
            priority={priority}
            width={400}
            height={400}
            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 280px"
            containerClassName="w-full h-full rounded-xl"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Desktop Hover Quick View Pill */}
        <div className="hidden sm:flex absolute inset-x-3 bottom-3 z-10 justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-slate-800 text-xs font-semibold border border-slate-200/80 shadow-md hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Quick View
          </button>
        </div>
      </div>

      {/* Info Panel */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1">
        {/* Brand & Rating */}
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-600/90 truncate">
            {product.brand}
          </span>
          <div className="inline-flex items-center gap-1 text-xs text-slate-600 shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-slate-700">{product.rating.toFixed(1)}</span>
            <span className="text-slate-400 hidden sm:inline">({product.reviews})</span>
          </div>
        </div>

        {/* Title */}
        <Link
          to={`/product/${product.id}`}
          className="text-sm sm:text-[15px] font-semibold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition-colors mb-2 min-h-[2.5rem]"
        >
          {product.name}
        </Link>

        {/* Tech Spec Micro-Chips */}
        {specChips.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {specChips.map((chip) => (
              <span
                key={chip}
                className="text-[10px] sm:text-[11px] font-medium text-slate-600 bg-slate-100/90 px-2 py-0.5 rounded-md truncate max-w-[130px]"
              >
                {chip}
              </span>
            ))}
          </div>
        )}

        {/* Flash Deal Progress Bar */}
        {showDealProgress && (
          <div className="mb-3">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="inline-flex items-center gap-1 font-medium text-red-600">
                <Flame className="w-3 h-3" /> {claimedPercent}% claimed
              </span>
              <span className="text-slate-400">{product.stock} left</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 to-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${claimedPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Bottom Price + Sleek Modern (+) Quick-Add / Quantity Stepper */}
        <div className="mt-auto pt-3 border-t border-slate-100">
          {!showDealProgress && product.stock > 0 && product.stock <= 8 && (
            <p className="text-[11px] font-medium text-red-500 mb-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              Only {product.stock} left
            </p>
          )}

          <div className="flex items-center justify-between gap-2">
            {/* Price Stack */}
            <div className="min-w-0">
              <span className="tabular-price block text-base sm:text-[17px] font-extrabold text-slate-900 leading-tight truncate">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="tabular-price block text-[11px] text-slate-400 line-through leading-tight mt-0.5">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
            </div>

            {/* Modern (+) Quick Add Button / Morphing Live Quantity Stepper */}
            <div className="shrink-0">
              <AnimatePresence mode="wait" initial={false}>
                {isOutOfStock ? (
                  <span
                    key="oos"
                    className="inline-flex items-center px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-400 text-[11px] font-semibold"
                  >
                    Sold out
                  </span>
                ) : cartQty > 0 ? (
                  <motion.div
                    key="stepper"
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.85, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                    className="inline-flex items-center bg-blue-600 text-white rounded-xl p-0.5 shadow-sm shadow-blue-600/25"
                  >
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => updateQuantity(product.id, cartQty - 1)}
                      aria-label={`Decrease quantity of ${product.name}`}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg hover:bg-blue-700 flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </motion.button>
                    <span className="tabular-price min-w-[22px] text-center text-xs font-bold">
                      {cartQty}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      disabled={cartQty >= product.stock}
                      onClick={handleQuickAdd}
                      aria-label={`Add one more ${product.name}`}
                      className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg hover:bg-blue-700 disabled:opacity-40 flex items-center justify-center transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="add-plus"
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.88 }}
                    onClick={handleQuickAdd}
                    aria-label={`Add ${product.name} to cart`}
                    title="Add to cart"
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center transition-all shadow-sm ${
                      justAdded
                        ? 'bg-green-600 text-white shadow-green-600/25'
                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/25'
                    }`}
                  >
                    {justAdded ? (
                      <Check className="w-5 h-5 stroke-[2.5]" />
                    ) : (
                      <Plus className="w-5 h-5 stroke-[2.5]" />
                    )}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useData } from '../context/DataContext';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/format';
import { SmartImage } from './SmartImage';
import { toast } from 'sonner';

export function WishlistDrawer() {
  const { wishlistIds, isWishlistOpen, setIsWishlistOpen, removeFromWishlist } = useWishlist();
  const { products } = useData();
  const { addToCart } = useCart();

  useEffect(() => {
    if (!isWishlistOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsWishlistOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWishlistOpen, setIsWishlistOpen]);

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Wishlist">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsWishlistOpen(false)}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col border-l border-slate-200/80"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
                  <Heart className="w-4 h-4 fill-red-500" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">Saved Items</h2>
                  <p className="text-xs text-slate-500">
                    {savedProducts.length} {savedProducts.length === 1 ? 'item' : 'items'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                aria-label="Close wishlist"
                className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {savedProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center px-6">
                  <div className="w-20 h-20 rounded-3xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4">
                    <Heart className="w-9 h-9 text-slate-300" />
                  </div>
                  <p className="text-base font-semibold text-slate-800">No saved items yet</p>
                  <p className="text-sm text-slate-400 mt-1 mb-6">
                    Tap the heart icon on any gadget to save it here for quick access.
                  </p>
                  <Link
                    to="/products"
                    onClick={() => setIsWishlistOpen(false)}
                    className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
                  >
                    Explore Gadgets <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {savedProducts.map((product) => (
                      <motion.div
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        transition={{ duration: 0.2 }}
                        className="flex gap-3.5 bg-white rounded-2xl p-3 border border-slate-200/75 shadow-xs"
                      >
                        <Link
                          to={`/product/${product.id}`}
                          onClick={() => setIsWishlistOpen(false)}
                          className="w-20 h-20 rounded-xl bg-slate-50 p-2 shrink-0 border border-slate-100"
                        >
                          <SmartImage
                            src={product.image}
                            alt={product.name}
                            width={80}
                            height={80}
                            sizes="80px"
                            className="w-full h-full object-contain"
                          />
                        </Link>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                to={`/product/${product.id}`}
                                onClick={() => setIsWishlistOpen(false)}
                                className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1"
                              >
                                {product.name}
                              </Link>
                              <p className="tabular-price text-sm font-bold text-blue-600 mt-0.5">
                                {formatPrice(product.price)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromWishlist(product.id)}
                              aria-label={`Remove ${product.name} from wishlist`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              addToCart(product, 1, true);
                              setIsWishlistOpen(false);
                              toast.success(`${product.name} moved to cart`);
                            }}
                            className="mt-2 inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-blue-600 transition-colors"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            Add to Cart
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

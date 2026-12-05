import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Truck, CheckCircle2 } from 'lucide-react';
import { StoreLayout } from '../components/StoreLayout';
import { SmartImage } from '../components/SmartImage';
import { useCart } from '../context/CartContext';
import { formatPrice, FREE_DELIVERY_THRESHOLD } from '../lib/format';

export function Cart() {
  const { items, updateQuantity, removeFromCart, totalPrice, totalItems, totalSavings } = useCart();

  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - totalPrice);
  const deliveryProgress = Math.min(100, (totalPrice / FREE_DELIVERY_THRESHOLD) * 100);
  const qualifiesFreeDelivery = totalPrice >= FREE_DELIVERY_THRESHOLD;

  return (
    <StoreLayout>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
            Order Bag
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Shopping Cart ({totalItems})
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center bg-white rounded-3xl border border-slate-200/75 shadow-soft">
            <div className="w-20 h-20 rounded-3xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4">
              <ShoppingBag className="w-9 h-9 text-slate-300" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Your cart is empty</h2>
            <p className="text-sm text-slate-500 mt-1 mb-6 max-w-sm">
              Discover flagship smartphones, laptops, and accessories at smart prices.
            </p>
            <Link
              to="/products"
              className="bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 shadow-sm"
            >
              Start Shopping <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Items Column */}
            <div className="lg:col-span-8 space-y-4">
              {/* Free Delivery Progress */}
              <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4">
                <div className="flex items-center gap-2 text-sm mb-2">
                  {qualifiesFreeDelivery ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                      <span className="font-semibold text-green-700">
                        Your order qualifies for Free Nationwide Delivery!
                      </span>
                    </>
                  ) : (
                    <>
                      <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="text-slate-600">
                        Add <strong className="text-slate-900 tabular-price">{formatPrice(remainingForFreeDelivery)}</strong> more to unlock Free Nationwide Delivery
                      </span>
                    </>
                  )}
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      qualifiesFreeDelivery ? 'bg-green-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${deliveryProgress}%` }}
                  />
                </div>
              </div>

              <AnimatePresence initial={false}>
                {items.map((item) => (
                  <motion.div
                    key={item.product.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 flex gap-4"
                  >
                    <Link
                      to={`/product/${item.product.id}`}
                      className="w-24 h-24 rounded-2xl bg-slate-50 border border-slate-100 p-2 shrink-0"
                    >
                      <SmartImage
                        src={item.product.image}
                        alt={item.product.name}
                        width={96}
                        height={96}
                        sizes="96px"
                        className="w-full h-full object-contain"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                            {item.product.brand}
                          </p>
                          <Link
                            to={`/product/${item.product.id}`}
                            className="text-sm sm:text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1"
                          >
                            {item.product.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          aria-label={`Remove ${item.product.name}`}
                          className="text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors p-1.5 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-l-xl transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold tabular-price">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-r-xl transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="tabular-price text-base font-bold text-slate-900">
                            {formatPrice(item.product.price * item.quantity)}
                          </p>
                          <p className="tabular-price text-xs text-slate-400">
                            {formatPrice(item.product.price)} each
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <div className="lg:col-span-4">
              <div className="bg-white rounded-3xl border border-slate-200/75 shadow-soft p-6 sticky top-28">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Order Summary</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal ({totalItems} items)</span>
                    <span className="tabular-price font-semibold text-slate-800">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                  {totalSavings > 0 && (
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Discount Savings</span>
                      <span className="tabular-price">-{formatPrice(totalSavings)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-500">
                    <span>Shipping</span>
                    <span className={`font-semibold ${qualifiesFreeDelivery ? 'text-green-600' : 'text-slate-700'}`}>
                      {qualifiesFreeDelivery ? 'Free' : '₦5,000'}
                    </span>
                  </div>
                  <div className="border-t border-slate-100 pt-3 flex justify-between text-base font-bold text-slate-900">
                    <span>Total</span>
                    <span className="tabular-price">
                      {formatPrice(totalPrice + (qualifiesFreeDelivery ? 0 : 5000))}
                    </span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  className="block w-full bg-blue-600 text-white text-center py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors mt-6 shadow-sm"
                >
                  Proceed to Checkout
                </Link>
                <Link
                  to="/products"
                  className="block w-full text-center text-sm font-medium text-slate-500 hover:text-blue-600 transition-colors mt-3"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </StoreLayout>
  );
}

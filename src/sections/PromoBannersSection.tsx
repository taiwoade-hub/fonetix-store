import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Sparkles, Gift, Plus, Check } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useCart } from '../context/CartContext';
import { SmartImage } from '../components/SmartImage';
import { formatPrice } from '../lib/format';
import { prefetchImage } from '../lib/imagePrefetch';
import { sanitizeUrl } from '../lib/security';
import type { PromoBanner, Product } from '../types';
import { toast } from 'sonner';

const BANNER_SNOW = [
  { left: '12%', size: 4, dur: '6s', delay: '0s' },
  { left: '34%', size: 5, dur: '7.5s', delay: '1.5s' },
  { left: '58%', size: 4, dur: '6.8s', delay: '0.8s' },
  { left: '80%', size: 5, dur: '7.2s', delay: '2.1s' },
];

const themeClasses: Record<
  PromoBanner['theme'],
  { bg: string; badge: string; cta: string; accentGlow: string }
> = {
  christmas: {
    bg: 'bg-gradient-to-br from-slate-950 via-[#17162c] to-[#28111a] border-red-500/30 text-white',
    badge: 'bg-red-500/20 text-red-200 border border-red-400/35',
    cta: 'bg-gradient-to-r from-red-600 to-blue-600 text-white hover:from-red-500 hover:to-blue-500',
    accentGlow: 'bg-red-500/20',
  },
  'black-friday': {
    bg: 'bg-slate-950 border-slate-800 text-white',
    badge: 'bg-blue-600 text-white',
    cta: 'bg-white text-slate-950 hover:bg-blue-50',
    accentGlow: 'bg-blue-600/25',
  },
  'dark-blue': {
    bg: 'bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 border-blue-900/60 text-white',
    badge: 'bg-blue-500/20 text-blue-300 border border-blue-400/30',
    cta: 'bg-blue-600 text-white hover:bg-blue-500',
    accentGlow: 'bg-blue-500/20',
  },
  'blue-gradient': {
    bg: 'bg-gradient-to-br from-blue-600 to-blue-700 border-blue-500/50 text-white',
    badge: 'bg-white/20 text-white',
    cta: 'bg-slate-950 text-white hover:bg-slate-900',
    accentGlow: 'bg-white/15',
  },
  'emerald-solar': {
    bg: 'bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 border-emerald-900/50 text-white',
    badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
    cta: 'bg-emerald-500 text-slate-950 hover:bg-emerald-400',
    accentGlow: 'bg-emerald-500/20',
  },
};

function PromoBannerCard({
  banner,
  products,
  index,
}: {
  banner: PromoBanner;
  products: Product[];
  index: number;
}) {
  const { addToCart, setIsCartOpen } = useCart();
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const showcaseProducts = useMemo(() => {
    if (banner.featuredProductIds && banner.featuredProductIds.length > 0) {
      const map = new Map(products.map((p) => [p.id, p]));
      const picked = banner.featuredProductIds
        .map((id) => map.get(id))
        .filter((p): p is Product => Boolean(p));
      if (picked.length > 0) return picked;
    }
    // Fallback to top discounted products so every promo banner auto-slides smoothly
    return products.filter((p) => (p.discount ?? 0) >= 15).slice(0, 5);
  }, [banner.featuredProductIds, products]);

  useEffect(() => {
    if (paused || showcaseProducts.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % showcaseProducts.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [paused, showcaseProducts.length]);

  // Warm the next product thumbnail before the auto-slide advances
  useEffect(() => {
    if (showcaseProducts.length <= 1) return;
    const nextProd = showcaseProducts[(slideIdx + 1) % showcaseProducts.length];
    if (nextProd?.image) {
      prefetchImage(nextProd.image, 'sm');
    }
  }, [showcaseProducts, slideIdx]);

  const style = themeClasses[banner.theme] || themeClasses['dark-blue'];
  const isChristmas = banner.theme === 'christmas';
  const activeProduct =
    showcaseProducts.length > 0
      ? showcaseProducts[slideIdx % showcaseProducts.length]
      : null;

  const handleQuickAdd = (product: Product) => {
    addToCart(product, 1, false);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1000);
    toast.success(`${product.name} added to cart`, {
      action: { label: 'View Cart', onClick: () => setIsCartOpen(true) },
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ delay: index * 0.06, duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`group relative rounded-3xl border overflow-hidden shadow-card p-6 sm:p-7 flex flex-col sm:flex-row items-center gap-6 ${style.bg}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl ${style.accentGlow}`}
      />

      {/* Gentle Snowflakes strictly on Christmas Promo Card */}
      {isChristmas && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {BANNER_SNOW.map((p, idx) => (
            <span
              key={idx}
              className="snow-flake absolute top-0 rounded-full bg-white/70"
              style={
                {
                  left: p.left,
                  width: p.size,
                  height: p.size,
                  '--snow-dur': p.dur,
                  '--snow-delay': p.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Left Copy */}
      <div className="relative z-10 flex-1 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${style.badge}`}
          >
            {isChristmas ? (
              <Gift className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <Sparkles className="w-3 h-3" />
            )}
            {banner.badge}
          </span>
          {banner.discountTag && (
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-red-500 text-white">
              {banner.discountTag}
            </span>
          )}
        </div>

        <h3 className="text-xl sm:text-2xl font-extrabold leading-tight tracking-tight">
          {banner.title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed max-w-md">
          {banner.subtitle}
        </p>

        <div className="pt-1 flex items-center gap-3 flex-wrap">
          <Link
            to={sanitizeUrl(banner.ctaLink, '/products')}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all hover:-translate-y-0.5 shadow-sm ${style.cta}`}
          >
            {banner.ctaText}
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Right Auto-Sliding Product Mini Card */}
      {activeProduct ? (
        <div className="relative z-10 w-full sm:w-52 shrink-0">
          <div className="rounded-2xl bg-white text-slate-900 p-3 shadow-xl border border-white/20 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeProduct.id}
                initial={{ opacity: 0, x: 22 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -22 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link
                  to={`/product/${activeProduct.id}`}
                  className="relative block aspect-[4/3] rounded-xl bg-slate-50 p-2.5 mb-2.5 overflow-hidden"
                >
                  {activeProduct.discount && (
                    <span className="absolute top-1.5 left-1.5 z-10 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      -{activeProduct.discount}%
                    </span>
                  )}
                  <SmartImage
                    src={activeProduct.image}
                    alt={activeProduct.name}
                    width={220}
                    height={165}
                    sizes="220px"
                    className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to={`/product/${activeProduct.id}`}
                      className="text-xs font-bold text-slate-900 hover:text-blue-600 line-clamp-1 transition-colors"
                    >
                      {activeProduct.name}
                    </Link>
                    <p className="tabular-price text-sm font-extrabold text-blue-600 mt-0.5">
                      {formatPrice(activeProduct.price)}
                    </p>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.85 }}
                    onClick={() => handleQuickAdd(activeProduct)}
                    aria-label={`Add ${activeProduct.name} to cart`}
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors shadow-xs ${
                      addedId === activeProduct.id
                        ? 'bg-green-600 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {addedId === activeProduct.id ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Mini Slide Dots */}
          {showcaseProducts.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 mt-2.5">
              {showcaseProducts.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`Show ${p.name}`}
                  onClick={() => setSlideIdx(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === slideIdx % showcaseProducts.length
                      ? isChristmas
                        ? 'w-5 bg-amber-300'
                        : 'w-5 bg-blue-400'
                      : 'w-1.5 bg-white/30 hover:bg-white/55'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      ) : banner.image ? (
        <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 shrink-0 rounded-2xl bg-white/95 p-3 shadow-lg">
          <SmartImage
            src={banner.image}
            alt={banner.title}
            width={220}
            height={220}
            className="w-full h-full object-contain"
          />
        </div>
      ) : null}
    </motion.div>
  );
}

export function PromoBannersSection() {
  const { promoBanners, products } = useData();
  const activeBanners = promoBanners.filter((b) => b.active);

  if (activeBanners.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div
        className={`grid gap-4 sm:gap-5 ${
          activeBanners.length === 1 ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
        }`}
      >
        {activeBanners.map((banner, i) => (
          <PromoBannerCard
            key={banner.id}
            banner={banner}
            products={products}
            index={i}
          />
        ))}
      </div>
    </section>
  );
}

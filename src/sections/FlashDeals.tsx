import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useData } from '../context/DataContext';
import { useCountdown } from '../hooks/useCountdown';
import type { StorefrontSection } from '../types';

function CountdownBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="bg-slate-900 text-white rounded-xl px-3 py-2 text-center min-w-[52px] shadow-xs">
      <div className="tabular-price text-base sm:text-lg font-extrabold leading-none">
        {String(value).padStart(2, '0')}
      </div>
      <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-medium">
        {label}
      </div>
    </div>
  );
}

export function FlashDeals({ section }: { section?: StorefrontSection }) {
  const { products: allProducts } = useData();
  const dealProducts = useMemo(() => {
    const flagged = allProducts.filter((p) => p.isFlashDeal);
    if (flagged.length >= 4) return flagged.slice(0, 4);
    const extras = allProducts
      .filter((p) => !p.isFlashDeal && (p.discount ?? 0) >= 18)
      .slice(0, 4 - flagged.length);
    return [...flagged, ...extras];
  }, [allProducts]);

  const timeLeft = useCountdown();

  if (dealProducts.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="relative bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-blue-500 to-red-500" />

        <div className="p-5 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 bg-red-500 text-white rounded-2xl flex items-center justify-center shadow-md shadow-red-500/20 shrink-0">
                <Zap className="w-5 h-5 fill-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {section?.title || 'Flash Deals'}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    {section?.eyebrow || 'Live Now'}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  {section?.subtitle || 'Limited-time price drops on top gadgets before midnight'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 mr-1 hidden sm:inline">
                  Ends in
                </span>
                <CountdownBox value={timeLeft.hours} label="hrs" />
                <span className="text-slate-300 font-bold text-lg">:</span>
                <CountdownBox value={timeLeft.minutes} label="min" />
                <span className="text-slate-300 font-bold text-lg">:</span>
                <CountdownBox value={timeLeft.seconds} label="sec" />
              </div>

              <Link
                to="/products?deal=true"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-blue-600 text-slate-800 hover:text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
              >
                All Deals <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {dealProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} showDealProgress />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

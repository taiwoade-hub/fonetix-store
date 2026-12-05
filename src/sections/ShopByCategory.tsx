import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useData } from '../context/DataContext';
import { getCategoryUrl } from '../lib/format';
import { SmartImage } from '../components/SmartImage';
import type { StorefrontSection } from '../types';

export function ShopByCategory({ section }: { section?: StorefrontSection }) {
  const { categories, products } = useData();

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [products]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
            {section?.eyebrow || 'Explore Departments'}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {section?.title || 'Shop by Category'}
          </h2>
        </div>
        <Link
          to="/products"
          className="text-sm text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 font-semibold shrink-0 group"
        >
          View all
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-7 gap-3 sm:gap-4">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ delay: i * 0.035, duration: 0.28 }}
          >
            <Link
              to={getCategoryUrl(cat.name)}
              className="group flex flex-col h-full bg-white rounded-2xl border border-slate-200/75 shadow-soft overflow-hidden hover:shadow-card hover:border-blue-200/80 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden bg-gradient-to-b from-slate-50 to-slate-100/70 p-3">
                <SmartImage
                  src={cat.image}
                  alt={cat.name}
                  priority={i < 4}
                  width={320}
                  height={240}
                  sizes="(max-width: 640px) 46vw, (max-width: 1024px) 24vw, 180px"
                  containerClassName="w-full h-full rounded-xl"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                />
              </div>
              <div className="p-3 flex flex-col flex-1 justify-between">
                <div>
                  <h3 className="text-xs sm:text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                    {cat.name}
                  </h3>
                  {cat.discount && (
                    <p className="text-[11px] text-blue-600 font-semibold mt-0.5">{cat.discount}</p>
                  )}
                  {cat.priceFrom && (
                    <p className="text-[11px] text-slate-500 mt-0.5">{cat.priceFrom}</p>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 font-medium mt-2">
                  {counts[cat.name] || 0} {counts[cat.name] === 1 ? 'item' : 'items'}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

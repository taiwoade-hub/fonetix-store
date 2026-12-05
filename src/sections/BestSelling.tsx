import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useData } from '../context/DataContext';
import type { StorefrontSection } from '../types';

const tabs = ['All', 'Smartphones', 'TVs & Audio', 'Solar & Power', 'Wi-Fi & Networking', 'Laptops', 'Accessories'];

export function BestSelling({ section }: { section?: StorefrontSection }) {
  const { products: allProducts } = useData();
  const [activeTab, setActiveTab] = useState('All');

  const products = useMemo(() => {
    const filtered =
      activeTab === 'All'
        ? allProducts
        : allProducts.filter((p) => p.category === activeTab);

    return [...filtered]
      .sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0))
      .slice(0, 8);
  }, [allProducts, activeTab]);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
            {section?.eyebrow || 'Customer Favorites'}
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {section?.title || 'Best Selling Tech'}
          </h2>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
          {tabs.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  active ? 'text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="best-selling-tab"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
                    className="absolute inset-0 bg-blue-600 rounded-xl shadow-xs"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            );
          })}
          <Link
            to="/products"
            className="ml-2 text-xs sm:text-sm text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0"
          >
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
        {products.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} priority={i < 4} />
        ))}
      </div>
    </section>
  );
}

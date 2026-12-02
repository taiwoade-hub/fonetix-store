import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, ChevronDown, Search, RotateCcw, Flame } from 'lucide-react';
import { StoreLayout } from '../components/StoreLayout';
import { ProductCard } from '../components/ProductCard';
import { useData } from '../context/DataContext';

type PriceRangeId = 'all' | 'under-100k' | '100k-500k' | '500k-1.5m' | 'over-1.5m';

const priceRanges: { id: PriceRangeId; label: string; min: number; max: number }[] = [
  { id: 'all', label: 'Any Price', min: 0, max: Infinity },
  { id: 'under-100k', label: 'Under ₦100,000', min: 0, max: 100_000 },
  { id: '100k-500k', label: '₦100k – ₦500k', min: 100_000, max: 500_000 },
  { id: '500k-1.5m', label: '₦500k – ₦1.5M', min: 500_000, max: 1_500_000 },
  { id: 'over-1.5m', label: '₦1.5M & Above', min: 1_500_000, max: Infinity },
];

export function Products() {
  const { products, categories } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState<PriceRangeId>('all');
  const [inStockOnly, setInStockOnly] = useState(false);

  const categoryParam = searchParams.get('category');
  const brandParam = searchParams.get('brand');
  const searchQuery = searchParams.get('search');
  const dealParam = searchParams.get('deal');
  const blackFridayParam = searchParams.get('blackfriday');

  const availableBrands = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.brand))).sort();
    return unique;
  }, [products]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    let result = [...products];

    if (categoryParam) {
      result = result.filter(
        (p) => p.category.toLowerCase() === categoryParam.toLowerCase()
      );
    }

    if (brandParam) {
      result = result.filter(
        (p) => p.brand.toLowerCase() === brandParam.toLowerCase()
      );
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (dealParam === 'true') {
      result = result.filter((p) => p.isFlashDeal || (p.discount ?? 0) >= 15);
    }

    if (blackFridayParam === 'true') {
      result = result.filter((p) => p.isBlackFriday);
    }

    if (inStockOnly) {
      result = result.filter((p) => p.stock > 0);
    }

    const activeRange = priceRanges.find((r) => r.id === priceRange);
    if (activeRange && activeRange.id !== 'all') {
      result = result.filter(
        (p) => p.price >= activeRange.min && p.price <= activeRange.max
      );
    }

    switch (sortBy) {
      case 'best-selling':
        result.sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0));
        break;
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return result;
  }, [products, categoryParam, brandParam, searchQuery, dealParam, blackFridayParam, inStockOnly, priceRange, sortBy]);

  const updateParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
    setPriceRange('all');
    setInStockOnly(false);
    setSortBy('featured');
  };

  const hasActiveFilters = Boolean(
    categoryParam || brandParam || searchQuery || dealParam || blackFridayParam || priceRange !== 'all' || inStockOnly
  );

  const pageTitle = searchQuery
    ? `Results for "${searchQuery}"`
    : blackFridayParam === 'true'
    ? 'Black Friday Mega Sale'
    : dealParam === 'true'
    ? 'Flash Deals & Discounts'
    : brandParam
    ? `${brandParam} Collection`
    : categoryParam || 'All Products';

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Categories
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateParam('category', null)}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
              !categoryParam
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>All Departments</span>
            <span className={`text-xs ${!categoryParam ? 'text-blue-100' : 'text-slate-400'}`}>
              {products.length}
            </span>
          </button>
          {categories.map((cat) => {
            const active = categoryParam?.toLowerCase() === cat.name.toLowerCase();
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('category', active ? null : cat.name)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{cat.name}</span>
                <span className={`text-xs ${active ? 'text-blue-100' : 'text-slate-400'}`}>
                  {categoryCounts[cat.name] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div className="pt-4 border-t border-slate-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Brands
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {availableBrands.map((brand) => {
            const active = brandParam?.toLowerCase() === brand.toLowerCase();
            return (
              <button
                key={brand}
                type="button"
                onClick={() => updateParam('brand', active ? null : brand)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="pt-4 border-t border-slate-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Price Range
        </h3>
        <div className="space-y-1">
          {priceRanges.map((range) => {
            const active = priceRange === range.id;
            return (
              <button
                key={range.id}
                type="button"
                onClick={() => setPriceRange(range.id)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Toggles */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5">
        <label className="flex items-center justify-between cursor-pointer text-sm text-slate-700">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
            <span className="w-2 h-2 rounded-full bg-blue-600" /> Black Friday
          </span>
          <input
            type="checkbox"
            checked={blackFridayParam === 'true'}
            onChange={(e) => updateParam('blackfriday', e.target.checked ? 'true' : null)}
            className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer text-sm text-slate-700">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Flame className="w-4 h-4 text-red-500" /> Deals Only
          </span>
          <input
            type="checkbox"
            checked={dealParam === 'true'}
            onChange={(e) => updateParam('deal', e.target.checked ? 'true' : null)}
            className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between cursor-pointer text-sm text-slate-700">
          <span className="font-medium">In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
          />
        </label>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAllFilters}
          className="w-full py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <StoreLayout>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Phonetix Catalog
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{pageTitle}</h1>
            <p className="text-slate-500 text-sm mt-1">
              Showing <span className="font-semibold text-slate-800">{filtered.length}</span>{' '}
              {filtered.length === 1 ? 'product' : 'products'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 bg-white border border-slate-200/90 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4 text-blue-600" />
              Filters
            </button>

            <div className="relative">
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-white border border-slate-200/90 pl-4 pr-9 py-2.5 rounded-xl text-sm font-semibold text-slate-700 focus:outline-none focus:border-blue-500 shadow-xs cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="best-selling">Best Selling</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-slate-400" />
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {hasActiveFilters && (
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            {categoryParam && (
              <span className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200/70 text-blue-700 text-xs px-3 py-1.5 rounded-full font-semibold">
                {categoryParam}
                <button type="button" onClick={() => updateParam('category', null)} aria-label="Remove category filter">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {brandParam && (
              <span className="inline-flex items-center gap-1.5 bg-slate-900 text-white text-xs px-3 py-1.5 rounded-full font-semibold">
                Brand: {brandParam}
                <button type="button" onClick={() => updateParam('brand', null)} aria-label="Remove brand filter">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {searchQuery && (
              <span className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200/70 text-blue-700 text-xs px-3 py-1.5 rounded-full font-semibold">
                Search: "{searchQuery}"
                <button type="button" onClick={() => updateParam('search', null)} aria-label="Remove search filter">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {blackFridayParam === 'true' && (
              <span className="inline-flex items-center gap-1.5 bg-slate-950 text-white text-xs px-3 py-1.5 rounded-full font-semibold">
                Black Friday
                <button type="button" onClick={() => updateParam('blackfriday', null)} aria-label="Remove Black Friday filter">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {dealParam === 'true' && (
              <span className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200/70 text-red-700 text-xs px-3 py-1.5 rounded-full font-semibold">
                Flash Deals
                <button type="button" onClick={() => updateParam('deal', null)} aria-label="Remove deal filter">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            {priceRange !== 'all' && (
              <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs px-3 py-1.5 rounded-full font-semibold">
                {priceRanges.find((r) => r.id === priceRange)?.label}
                <button type="button" onClick={() => setPriceRange('all')} aria-label="Remove price filter">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-slate-500 hover:text-blue-600 underline ml-1"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Main Content Grid: Sticky Sidebar + Products */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-slate-200/75 shadow-soft p-5 sticky top-28">
            {filterSidebarContent}
          </aside>

          {/* Products Grid */}
          <div className="lg:col-span-9">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {filtered.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 px-6 bg-white rounded-3xl border border-slate-200/75 shadow-soft">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <Search className="w-7 h-7 text-slate-400" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">No matching products found</h2>
                <p className="text-sm text-slate-500 mt-1 mb-6 max-w-sm mx-auto">
                  Try clearing one of your filters or exploring another category.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Product filters">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed top-0 left-0 h-full w-full max-w-xs bg-white shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h2 className="font-bold text-slate-900">Filter Products</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">{filterSidebarContent}</div>
              <div className="p-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold"
                >
                  Show {filtered.length} Results
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </StoreLayout>
  );
}

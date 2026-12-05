import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useData } from '../context/DataContext';
import { sanitizeUrl } from '../lib/security';
import type { StorefrontSection } from '../types';

interface Props {
  section: StorefrontSection;
}

export function CustomCollectionSection({ section }: Props) {
  const { products } = useData();

  const items = useMemo(() => {
    const max = section.maxItems || 8;
    let filtered = products;

    switch (section.filterMode) {
      case 'black-friday':
        filtered = products.filter((p) => p.isBlackFriday);
        break;
      case 'flash-deal':
        filtered = products.filter((p) => p.isFlashDeal);
        break;
      case 'new':
        filtered = products.filter((p) => p.isNew);
        break;
      case 'category':
        filtered = section.filterValue
          ? products.filter(
              (p) => p.category.toLowerCase() === section.filterValue?.toLowerCase()
            )
          : products;
        break;
      case 'brand':
        filtered = section.filterValue
          ? products.filter(
              (p) => p.brand.toLowerCase() === section.filterValue?.toLowerCase()
            )
          : products;
        break;
      case 'manual':
        if (section.productIds && section.productIds.length > 0) {
          const map = new Map(products.map((p) => [p.id, p]));
          filtered = section.productIds
            .map((id) => map.get(id))
            .filter((p): p is NonNullable<typeof p> => Boolean(p));
        }
        break;
      default:
        break;
    }

    return filtered.slice(0, max);
  }, [products, section]);

  if (items.length === 0) return null;

  const isBlackFridayTheme = section.theme === 'black-friday';
  const isDarkTheme = section.theme === 'dark';
  const isBlueTint = section.theme === 'blue-tint';

  if (isBlackFridayTheme || isDarkTheme) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="relative rounded-3xl bg-slate-950 border border-slate-800/90 shadow-xl overflow-hidden p-5 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 right-10 w-80 h-80 rounded-full bg-blue-600/20 blur-3xl"
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-5 border-b border-slate-800/80">
            <div>
              {section.eyebrow && (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/15 border border-blue-500/25 px-3 py-1 rounded-full mb-2.5">
                  <Sparkles className="w-3 h-3" />
                  {section.eyebrow}
                </span>
              )}
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className="text-xs sm:text-sm text-slate-400 mt-1">{section.subtitle}</p>
              )}
            </div>
            {section.ctaLink && (
              <Link
                to={sanitizeUrl(section.ctaLink, '/products')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-semibold transition-colors shrink-0 self-start sm:self-auto"
              >
                {section.ctaText || 'View all'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          <div className="relative z-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {items.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div
        className={
          isBlueTint
            ? 'bg-gradient-to-b from-blue-50/70 to-white rounded-3xl border border-blue-100/90 p-5 sm:p-8 shadow-soft'
            : ''
        }
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            {section.eyebrow && (
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
                {section.eyebrow}
              </p>
            )}
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{section.title}</h2>
            {section.subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 mt-1">{section.subtitle}</p>
            )}
          </div>
          {section.ctaLink && (
            <Link
              to={sanitizeUrl(section.ctaLink, '/products')}
              className="text-sm text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 font-semibold shrink-0 group"
            >
              {section.ctaText || 'View all'}
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {items.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

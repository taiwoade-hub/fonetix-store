import { Link } from 'react-router-dom';
import { brands } from '../data/store';
import { getBrandUrl } from '../lib/format';

export function BrandCarousel() {
  return (
    <section aria-label="Featured brands" className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
      <div className="relative bg-white rounded-2xl border border-slate-200/75 shadow-soft py-4 overflow-hidden pause-on-hover">
        {/* Soft Side Fade Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-white to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-white to-transparent z-10"
        />

        <div className="marquee-track flex items-center whitespace-nowrap animate-marquee-slow will-change-transform">
          {[0, 1].map((group) => (
            <div
              key={group}
              className="flex items-center gap-3 sm:gap-5 px-2 shrink-0"
              aria-hidden={group === 1}
            >
              {brands.map((brand) => (
                <Link
                  key={`${group}-${brand.name}`}
                  to={getBrandUrl(brand.name)}
                  tabIndex={group === 1 ? -1 : 0}
                  className="px-5 py-2 rounded-xl bg-slate-50/90 hover:bg-blue-50 border border-slate-100 hover:border-blue-200 text-sm sm:text-base font-display font-bold tracking-wider text-slate-500 hover:text-blue-600 transition-all select-none"
                >
                  {brand.display}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { useData } from '../context/DataContext';
import { SmartImage } from '../components/SmartImage';
import type { PromoBanner } from '../types';

const themeClasses: Record<
  PromoBanner['theme'],
  { bg: string; badge: string; cta: string; accentGlow: string }
> = {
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

export function PromoBannersSection() {
  const { promoBanners } = useData();
  const activeBanners = promoBanners.filter((b) => b.active);

  if (activeBanners.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div
        className={`grid gap-4 sm:gap-5 ${
          activeBanners.length === 1 ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
        }`}
      >
        {activeBanners.map((banner, i) => {
          const style = themeClasses[banner.theme] || themeClasses['dark-blue'];
          return (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ delay: i * 0.06, duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative rounded-3xl border overflow-hidden shadow-card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6 ${style.bg}`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl ${style.accentGlow}`}
              />

              <div className="relative z-10 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${style.badge}`}
                  >
                    <Sparkles className="w-3 h-3" />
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

                <div className="pt-1">
                  <Link
                    to={banner.ctaLink || '/products'}
                    className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all hover:-translate-y-0.5 shadow-sm ${style.cta}`}
                  >
                    {banner.ctaText}
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {banner.image && (
                <div className="relative z-10 w-36 h-36 sm:w-44 sm:h-44 shrink-0 rounded-2xl bg-white/95 p-3 shadow-lg group-hover:scale-105 transition-transform duration-500">
                  <SmartImage
                    src={banner.image}
                    alt={banner.title}
                    width={220}
                    height={220}
                    className="w-full h-full object-contain"
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

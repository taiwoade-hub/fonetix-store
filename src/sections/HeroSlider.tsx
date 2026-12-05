import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Camera,
  Battery,
  Cpu,
  Sparkles,
  ArrowUpRight,
  Gift,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { getCategoryUrl } from '../lib/format';
import { sanitizeUrl } from '../lib/security';
import { prefetchImage } from '../lib/imagePrefetch';
import { SmartImage } from '../components/SmartImage';

const SLIDE_DURATION_MS = 5500;

const SNOW_PARTICLES = [
  { left: '8%', size: 5, dur: '6.5s', delay: '0s' },
  { left: '22%', size: 4, dur: '8s', delay: '1.2s' },
  { left: '38%', size: 6, dur: '7.2s', delay: '2.4s' },
  { left: '54%', size: 4, dur: '6.8s', delay: '0.7s' },
  { left: '68%', size: 5, dur: '7.8s', delay: '1.8s' },
  { left: '82%', size: 6, dur: '6.2s', delay: '3.1s' },
  { left: '93%', size: 4, dur: '8.4s', delay: '0.4s' },
];

const specIcons: Record<string, React.ReactNode> = {
  '200MP Camera': <Camera className="w-3.5 h-3.5" />,
  '48MP Camera': <Camera className="w-3.5 h-3.5" />,
  '5000mAh Battery': <Battery className="w-3.5 h-3.5" />,
  'All-day Battery': <Battery className="w-3.5 h-3.5" />,
  '22hr Battery': <Battery className="w-3.5 h-3.5" />,
  '2048Wh LiFePO4': <Battery className="w-3.5 h-3.5" />,
  '10-Yr Battery Life': <Battery className="w-3.5 h-3.5" />,
  'A17 Pro Chip': <Cpu className="w-3.5 h-3.5" />,
  'M3 Pro Chip': <Cpu className="w-3.5 h-3.5" />,
  'Snapdragon 8 Gen 3': <Cpu className="w-3.5 h-3.5" />,
  '18GB RAM': <Cpu className="w-3.5 h-3.5" />,
};

export function HeroSlider() {
  const { heroSlides } = useData();
  const activeSlides = useMemo(
    () => heroSlides.filter((s) => s.active !== false),
    [heroSlides]
  );

  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [selectedTierBySlide, setSelectedTierBySlide] = useState<Record<string, number>>({});

  const safeIndex = activeSlides.length > 0 ? current % activeSlides.length : 0;

  const next = useCallback(() => {
    if (activeSlides.length <= 1) return;
    setDirection(1);
    setCurrent((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const prev = useCallback(() => {
    if (activeSlides.length <= 1) return;
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  }, [activeSlides.length]);

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    const timer = setInterval(next, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [next, paused, activeSlides.length]);

  // Pre-warm next slide WebP so auto-transitions paint immediately with zero shimmer
  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const nextSlide = activeSlides[(safeIndex + 1) % activeSlides.length];
    if (nextSlide?.image) {
      prefetchImage(nextSlide.image, 'full');
    }
  }, [activeSlides, safeIndex]);

  if (activeSlides.length === 0) return null;

  const slide = activeSlides[safeIndex];
  const selectedTierIndex = selectedTierBySlide[slide.id] ?? 0;
  const activePricing = slide.pricing?.[selectedTierIndex];
  const ctaHref = sanitizeUrl(
    slide.ctaLink ||
      (slide.productId
        ? `/product/${slide.productId}`
        : slide.category
        ? getCategoryUrl(slide.category)
        : '/products'),
    '/products'
  );

  const isChristmas = slide.accent === 'christmas';
  const isBlackFriday = slide.accent === 'black-friday';
  const isEmerald = slide.accent === 'emerald';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className={`relative rounded-3xl overflow-hidden border shadow-xl transition-colors duration-500 ${
          isChristmas
            ? 'bg-gradient-to-br from-slate-950 via-[#14172b] to-[#231018] border-red-500/25'
            : 'bg-slate-950 border-slate-800/80'
        }`}
      >
        {/* Subtle Ambient Glows */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-32 -right-24 w-[460px] h-[460px] rounded-full blur-3xl transition-colors duration-500 ${
            isChristmas
              ? 'bg-red-600/20'
              : isEmerald
              ? 'bg-emerald-500/20'
              : 'bg-blue-600/25'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-32 -left-24 w-[360px] h-[360px] rounded-full blur-3xl transition-colors duration-500 ${
            isChristmas
              ? 'bg-blue-600/20'
              : isBlackFriday
              ? 'bg-red-500/15'
              : 'bg-blue-500/10'
          }`}
        />

        {/* Subtle GPU Snowfall strictly on Christmas Slide */}
        {isChristmas && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
            {SNOW_PARTICLES.map((p, idx) => (
              <span
                key={idx}
                className="snow-flake absolute top-0 rounded-full bg-white/75 shadow-[0_0_8px_rgba(255,255,255,0.6)]"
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

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center px-6 sm:px-10 lg:px-14 py-8 sm:py-10 lg:py-12 min-h-[420px] md:min-h-[460px]">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -24 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full mb-4 border ${
                    isChristmas
                      ? 'bg-red-500/20 border-red-400/40 text-red-200'
                      : isBlackFriday
                      ? 'bg-red-500/20 border-red-500/40 text-red-300'
                      : isEmerald
                      ? 'bg-emerald-500/20 border-emerald-500/35 text-emerald-300'
                      : 'bg-blue-600/20 border-blue-500/30 text-blue-300'
                  }`}
                >
                  {isChristmas ? (
                    <Gift className="w-3.5 h-3.5 text-amber-300" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  {slide.badge}
                </span>

                <h1 className="text-3xl sm:text-4xl lg:text-[3.25rem] font-extrabold text-white leading-[1.08] tracking-tight">
                  {slide.title}{' '}
                  <span
                    className={`block sm:inline lg:block ${
                      isChristmas
                        ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-red-300 to-blue-400'
                        : isEmerald
                        ? 'text-emerald-400'
                        : 'text-blue-400'
                    }`}
                  >
                    {slide.subtitle}
                  </span>
                </h1>

                <p className="text-slate-300/90 mt-3.5 text-sm sm:text-base max-w-lg leading-relaxed">
                  {slide.description}
                </p>

                {slide.specs && slide.specs.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-5">
                    {slide.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-slate-200 text-xs font-medium"
                      >
                        <span className={isChristmas ? 'text-amber-300' : 'text-blue-400'}>
                          {specIcons[spec.label] ||
                            (isChristmas ? (
                              <Gift className="w-3.5 h-3.5" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5" />
                            ))}
                        </span>
                        {spec.label}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 mt-7">
                  <Link
                    to={ctaHref}
                    className={`inline-flex items-center gap-2 text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-lg transition-all hover:-translate-y-0.5 ${
                      isChristmas
                        ? 'bg-gradient-to-r from-red-600 to-blue-600 hover:from-red-500 hover:to-blue-500 shadow-red-600/20'
                        : 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/25'
                    }`}
                  >
                    {slide.cta}
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/products?deal=true"
                    className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-3 rounded-xl text-sm font-semibold transition-colors"
                  >
                    View Flash Deals
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Product Showcase Card */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`visual-${slide.id}`}
                initial={{ opacity: 0, x: direction * 30, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -30, scale: 0.96 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md"
              >
                <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-white/95 shadow-2xl aspect-[16/10]">
                  <SmartImage
                    src={slide.image}
                    alt={`${slide.title} ${slide.subtitle}`}
                    priority={safeIndex === 0}
                    width={640}
                    height={400}
                    sizes="(max-width: 1024px) 92vw, 480px"
                    containerClassName="w-full h-full"
                    className={`w-full h-full ${
                      slide.image.includes('/hero/') || slide.image.startsWith('data:image/')
                        ? 'object-cover'
                        : 'object-contain p-4'
                    }`}
                  />
                  {activePricing && (
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-slate-950/85 backdrop-blur-md border border-white/15 rounded-xl px-3.5 py-2">
                      <span className="text-xs text-slate-300 font-medium">
                        {activePricing.storage}
                      </span>
                      <span
                        className={`tabular-price text-sm font-bold ${
                          isChristmas ? 'text-amber-300' : 'text-blue-400'
                        }`}
                      >
                        {activePricing.price}
                      </span>
                    </div>
                  )}
                </div>

                {slide.pricing && slide.pricing.length > 0 && (
                  <div className="mt-3 flex items-center justify-between gap-2 bg-white/[0.06] backdrop-blur-md border border-white/10 rounded-2xl p-2">
                    <span className="text-[11px] font-medium text-slate-400 pl-2 hidden sm:inline">
                      Options
                    </span>
                    <div className="flex items-center gap-1.5 flex-1 justify-end flex-wrap">
                      {slide.pricing.map((option, idx) => {
                        const active = idx === selectedTierIndex;
                        return (
                          <button
                            key={option.storage}
                            type="button"
                            onClick={() =>
                              setSelectedTierBySlide((prevMap) => ({
                                ...prevMap,
                                [slide.id]: idx,
                              }))
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                              active
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'text-slate-300 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            {option.storage}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Controls Bar with Live Auto-Slide Progress Indicator */}
        {activeSlides.length > 1 && (
          <div className="relative z-20 flex items-center justify-between px-6 sm:px-10 lg:px-14 pb-5">
            <div className="flex items-center gap-2">
              {activeSlides.map((s, i) => {
                const isActive = i === safeIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to slide ${i + 1}: ${s.title}`}
                    onClick={() => {
                      setDirection(i > safeIndex ? 1 : -1);
                      setCurrent(i);
                    }}
                    className={`relative h-2 rounded-full overflow-hidden transition-all duration-300 ${
                      isActive ? 'w-10 bg-white/25' : 'w-2 bg-white/25 hover:bg-white/45'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        key={`${s.id}-${paused ? 'paused' : 'play'}`}
                        initial={{ width: '0%' }}
                        animate={{ width: paused ? '40%' : '100%' }}
                        transition={{
                          duration: paused ? 0.2 : SLIDE_DURATION_MS / 1000,
                          ease: 'linear',
                        }}
                        className={`block h-full rounded-full ${
                          isChristmas ? 'bg-red-400' : 'bg-blue-500'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

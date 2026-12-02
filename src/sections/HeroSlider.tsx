import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Camera, Battery, Cpu, Sparkles, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { getCategoryUrl } from '../lib/format';
import { SmartImage } from '../components/SmartImage';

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
  const [paused, setPaused] = useState(false);
  const [selectedTierBySlide, setSelectedTierBySlide] = useState<Record<string, number>>({});

  const safeIndex = activeSlides.length > 0 ? current % activeSlides.length : 0;

  const next = useCallback(() => {
    if (activeSlides.length <= 1) return;
    setCurrent((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const prev = useCallback(() => {
    if (activeSlides.length <= 1) return;
    setCurrent((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  }, [activeSlides.length]);

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, paused, activeSlides.length]);

  if (activeSlides.length === 0) return null;

  const slide = activeSlides[safeIndex];
  const selectedTierIndex = selectedTierBySlide[slide.id] ?? 0;
  const activePricing = slide.pricing?.[selectedTierIndex];
  const ctaHref =
    slide.ctaLink ||
    (slide.productId
      ? `/product/${slide.productId}`
      : slide.category
      ? getCategoryUrl(slide.category)
      : '/products');

  const isBlackFriday = slide.accent === 'black-friday';
  const isEmerald = slide.accent === 'emerald';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative rounded-3xl bg-slate-950 overflow-hidden border border-slate-800/80 shadow-xl"
      >
        {/* Ambient Lighting */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-32 -right-24 w-[460px] h-[460px] rounded-full blur-3xl ${
            isEmerald ? 'bg-emerald-500/20' : 'bg-blue-600/25'
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -bottom-32 -left-24 w-[360px] h-[360px] rounded-full blur-3xl ${
            isBlackFriday ? 'bg-red-500/15' : 'bg-blue-500/10'
          }`}
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center px-6 sm:px-10 lg:px-14 py-8 sm:py-10 lg:py-12 min-h-[420px] md:min-h-[460px]">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full mb-4 border ${
                    isBlackFriday
                      ? 'bg-red-500/20 border-red-500/40 text-red-300'
                      : isEmerald
                      ? 'bg-emerald-500/20 border-emerald-500/35 text-emerald-300'
                      : 'bg-blue-600/20 border-blue-500/30 text-blue-300'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  {slide.badge}
                </span>

                <h1 className="text-3xl sm:text-4xl lg:text-[3.25rem] font-extrabold text-white leading-[1.08] tracking-tight">
                  {slide.title}{' '}
                  <span
                    className={`block sm:inline lg:block ${
                      isEmerald ? 'text-emerald-400' : 'text-blue-400'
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
                        <span className="text-blue-400">
                          {specIcons[spec.label] || <Sparkles className="w-3.5 h-3.5" />}
                        </span>
                        {spec.label}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 mt-7">
                  <Link
                    to={ctaHref}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-blue-600/25 transition-all hover:-translate-y-0.5"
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
            <AnimatePresence mode="wait">
              <motion.div
                key={`visual-${slide.id}`}
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -8 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-md"
              >
                <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-white/95 shadow-2xl aspect-[16/10]">
                  <SmartImage
                    src={slide.image}
                    alt={`${slide.title} ${slide.subtitle}`}
                    priority={safeIndex === 0}
                    width={640}
                    height={400}
                    containerClassName="w-full h-full"
                    className={`w-full h-full ${
                      slide.image.includes('/hero/') ? 'object-cover' : 'object-contain p-4'
                    }`}
                  />
                  {activePricing && (
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between bg-slate-950/85 backdrop-blur-md border border-white/15 rounded-xl px-3.5 py-2">
                      <span className="text-xs text-slate-300 font-medium">
                        {activePricing.storage}
                      </span>
                      <span className="tabular-price text-sm font-bold text-blue-400">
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

        {/* Bottom Controls Bar */}
        {activeSlides.length > 1 && (
          <div className="relative z-20 flex items-center justify-between px-6 sm:px-10 lg:px-14 pb-5">
            <div className="flex items-center gap-2">
              {activeSlides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Go to slide ${i + 1}: ${s.title}`}
                  onClick={() => setCurrent(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === safeIndex ? 'bg-blue-500 w-8' : 'bg-white/25 hover:bg-white/45 w-2'
                  }`}
                />
              ))}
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

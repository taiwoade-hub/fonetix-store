import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { SmartImage } from '../SmartImage';
import { ImageDropzone } from './ImageDropzone';
import { STUDIO_BANNER_IMAGES } from './studioImages';
import { sanitizeImageSrc, sanitizeText, sanitizeUrl } from '../../lib/security';
import type { HeroSlide, PromoBanner } from '../../types';
import { toast } from 'sonner';

export function BannerManager() {
  const {
    heroSlides,
    promoBanners,
    products,
    addHeroSlide,
    updateHeroSlide,
    deleteHeroSlide,
    moveHeroSlide,
    addPromoBanner,
    updatePromoBanner,
    deletePromoBanner,
  } = useData();

  const [subTab, setSubTab] = useState<'hero' | 'promo'>('hero');
  const [editingHero, setEditingHero] = useState<HeroSlide | null>(null);
  const [heroModalOpen, setHeroModalOpen] = useState(false);

  const [editingPromo, setEditingPromo] = useState<PromoBanner | null>(null);
  const [promoModalOpen, setPromoModalOpen] = useState(false);

  const [heroForm, setHeroForm] = useState({
    badge: 'SANTA TECH GIFT DROP',
    title: '',
    subtitle: '',
    description: '',
    cta: 'Shop Now',
    ctaLink: '/products?deal=true',
    image: '/images/hero/christmas-santa-tech.webp',
    accent: 'christmas' as NonNullable<HeroSlide['accent']>,
    specsText: 'Up to 35% Off, Free Delivery ₦200k+, Verified Warranty',
    active: true,
  });

  const [promoForm, setPromoForm] = useState({
    badge: 'SPECIAL CAMPAIGN',
    discountTag: 'UP TO 30% OFF',
    title: '',
    subtitle: '',
    ctaText: 'Shop Deals',
    ctaLink: '/products?deal=true',
    image: '/images/hero/christmas-santa-tech.webp',
    featuredProductIds: [] as string[],
    theme: 'christmas' as PromoBanner['theme'],
    placement: 'after-categories' as PromoBanner['placement'],
    active: true,
  });

  const openHeroEditor = (slide?: HeroSlide) => {
    if (slide) {
      setEditingHero(slide);
      setHeroForm({
        badge: slide.badge,
        title: slide.title,
        subtitle: slide.subtitle,
        description: slide.description,
        cta: slide.cta,
        ctaLink: slide.ctaLink || (slide.productId ? `/product/${slide.productId}` : '/products'),
        image: slide.image,
        accent: slide.accent || 'blue',
        specsText: (slide.specs || []).map((s) => s.label).join(', '),
        active: slide.active !== false,
      });
    } else {
      setEditingHero(null);
      setHeroForm({
        badge: 'CHRISTMAS HOLIDAY DROP',
        title: 'Holiday Tech',
        subtitle: 'Up to 35% Off',
        description: 'Unwrap massive holiday savings on Smart TVs, Solar Kits, and 5G Routers.',
        cta: 'Shop Holiday Deals',
        ctaLink: '/products?deal=true',
        image: '/images/hero/christmas-santa-tech.webp',
        accent: 'christmas',
        specsText: 'Up to 35% Off, Free Delivery ₦200k+, Original Warranty',
        active: true,
      });
    }
    setHeroModalOpen(true);
  };

  const saveHero = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroForm.image) {
      toast.error('Please upload or choose a banner image');
      return;
    }

    const specs = heroForm.specsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((label) => ({ label, value: '' }));

    const payload: Omit<HeroSlide, 'id'> = {
      badge: sanitizeText(heroForm.badge, 50),
      title: sanitizeText(heroForm.title, 80),
      subtitle: sanitizeText(heroForm.subtitle, 80),
      description: sanitizeText(heroForm.description, 280),
      cta: sanitizeText(heroForm.cta, 40) || 'Shop Now',
      ctaLink: sanitizeUrl(heroForm.ctaLink, '/products'),
      image: sanitizeImageSrc(heroForm.image, '/images/hero/christmas-santa-tech.webp'),
      accent: heroForm.accent,
      specs,
      active: heroForm.active,
      pricing: editingHero?.pricing,
    };

    if (editingHero) {
      updateHeroSlide(editingHero.id, payload);
      toast.success('Hero banner updated');
    } else {
      addHeroSlide(payload);
      toast.success('New hero banner published to storefront');
    }
    setHeroModalOpen(false);
  };

  const openPromoEditor = (banner?: PromoBanner) => {
    if (banner) {
      setEditingPromo(banner);
      setPromoForm({
        badge: banner.badge,
        discountTag: banner.discountTag || '',
        title: banner.title,
        subtitle: banner.subtitle,
        ctaText: banner.ctaText,
        ctaLink: banner.ctaLink,
        image: banner.image || '/images/hero/christmas-santa-tech.webp',
        featuredProductIds: banner.featuredProductIds || [],
        theme: banner.theme,
        placement: banner.placement,
        active: banner.active,
      });
    } else {
      setEditingPromo(null);
      setPromoForm({
        badge: "SANTA'S HOLIDAY PICK",
        discountTag: 'SAVE 35%',
        title: 'Festive Home Tech Event',
        subtitle:
          'Auto-sliding festive deals on 4K Smart TVs, Lithium Solar Kits, and 5G Wi-Fi Routers.',
        ctaText: 'Shop Holiday Deals',
        ctaLink: '/products?deal=true',
        image: '/images/hero/christmas-santa-tech.webp',
        featuredProductIds: ['2', '17', '20', '24'],
        theme: 'christmas',
        placement: 'after-categories',
        active: true,
      });
    }
    setPromoModalOpen(true);
  };

  const toggleFeaturedProduct = (id: string) => {
    setPromoForm((prev) => ({
      ...prev,
      featuredProductIds: prev.featuredProductIds.includes(id)
        ? prev.featuredProductIds.filter((pid) => pid !== id)
        : [...prev.featuredProductIds, id],
    }));
  };

  const savePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<PromoBanner, 'id'> = {
      badge: sanitizeText(promoForm.badge, 50),
      discountTag: sanitizeText(promoForm.discountTag, 30) || undefined,
      title: sanitizeText(promoForm.title, 100),
      subtitle: sanitizeText(promoForm.subtitle, 260),
      ctaText: sanitizeText(promoForm.ctaText, 40) || 'Explore',
      ctaLink: sanitizeUrl(promoForm.ctaLink, '/products'),
      image: sanitizeImageSrc(promoForm.image, '') || undefined,
      featuredProductIds:
        promoForm.featuredProductIds.length > 0 ? promoForm.featuredProductIds : undefined,
      theme: promoForm.theme,
      placement: promoForm.placement,
      active: promoForm.active,
    };

    if (editingPromo) {
      updatePromoBanner(editingPromo.id, payload);
      toast.success('Promo banner updated');
    } else {
      addPromoBanner(payload);
      toast.success('New promo banner published');
    }
    setPromoModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 mb-5">
          <div>
            <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl">
              Banners & Hero Studio
            </h2>
            <p className="text-xs text-slate-500">
              Drag & drop banner art, reorder slides, and manage auto-sliding promo campaigns.
            </p>
          </div>
          <button
            type="button"
            onClick={() => (subTab === 'hero' ? openHeroEditor() : openPromoEditor())}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 sm:py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
            {subTab === 'hero' ? 'New Hero Slide' : 'New Promo Banner'}
          </button>
        </div>

        {/* Subtabs */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 border-b border-slate-100 pb-4 mb-5">
          <button
            type="button"
            onClick={() => setSubTab('hero')}
            className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              subTab === 'hero'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Hero Slides ({heroSlides.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('promo')}
            className={`px-3.5 py-2.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              subTab === 'promo'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Promo Banners ({promoBanners.length})
          </button>
        </div>

        {/* Hero Slides List */}
        {subTab === 'hero' && (
          <div className="space-y-3">
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`flex flex-col sm:flex-row sm:items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl border transition-all ${
                  slide.active !== false
                    ? 'bg-white border-slate-200/80'
                    : 'bg-slate-50 border-slate-200/50 opacity-65'
                }`}
              >
                <div className="w-full sm:w-28 h-28 sm:h-20 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                  <SmartImage
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                      {slide.badge}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        slide.active !== false
                          ? 'bg-green-100 text-green-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {slide.active !== false ? 'Live' : 'Hidden'}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 truncate">
                    {slide.title} <span className="text-blue-600">{slide.subtitle}</span>
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 sm:line-clamp-1 mt-0.5">
                    {slide.description}
                  </p>
                </div>

                {/* Touch-Friendly Controls */}
                <div className="flex items-center justify-between sm:justify-end gap-1.5 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveHeroSlide(slide.id, 'up')}
                      aria-label="Move slide up"
                      className="w-9 h-9 rounded-xl bg-slate-50 sm:bg-transparent text-slate-500 hover:bg-slate-100 disabled:opacity-30 flex items-center justify-center"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === heroSlides.length - 1}
                      onClick={() => moveHeroSlide(slide.id, 'down')}
                      aria-label="Move slide down"
                      className="w-9 h-9 rounded-xl bg-slate-50 sm:bg-transparent text-slate-500 hover:bg-slate-100 disabled:opacity-30 flex items-center justify-center"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateHeroSlide(slide.id, { active: slide.active === false });
                        toast.success(
                          slide.active === false ? 'Hero slide enabled' : 'Hero slide hidden'
                        );
                      }}
                      aria-label="Toggle visibility"
                      className="w-9 h-9 rounded-xl bg-slate-50 sm:bg-transparent text-slate-600 hover:bg-slate-100 flex items-center justify-center"
                    >
                      {slide.active !== false ? (
                        <Eye className="w-4 h-4 text-green-600" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openHeroEditor(slide)}
                      aria-label="Edit hero slide"
                      className="inline-flex items-center gap-1 px-3 py-2 sm:p-2 rounded-xl bg-blue-600 sm:bg-transparent text-white sm:text-blue-600 sm:hover:bg-blue-50 text-xs font-semibold"
                    >
                      <Edit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="sm:hidden">Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete hero slide "${slide.title}"?`)) {
                          deleteHeroSlide(slide.id);
                          toast.success('Hero slide deleted');
                        }
                      }}
                      aria-label="Delete hero slide"
                      className="w-9 h-9 rounded-xl bg-red-50 sm:bg-transparent text-red-600 sm:hover:bg-red-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Promo Banners List */}
        {subTab === 'promo' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {promoBanners.map((banner) => (
              <div
                key={banner.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                  banner.active
                    ? 'bg-white border-slate-200/80'
                    : 'bg-slate-50 border-slate-200/60 opacity-65'
                }`}
              >
                <div className="flex gap-3.5">
                  {banner.image ? (
                    <div className="w-20 h-20 rounded-xl bg-slate-50 border border-slate-100 overflow-hidden shrink-0">
                      <SmartImage
                        src={banner.image}
                        alt={banner.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-900 text-white">
                        {banner.badge}
                      </span>
                      {banner.discountTag && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500 text-white">
                          {banner.discountTag}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-1">
                      {banner.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{banner.subtitle}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-400">
                    Theme: <strong className="text-slate-600">{banner.theme}</strong>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        updatePromoBanner(banner.id, { active: !banner.active });
                        toast.success(banner.active ? 'Banner hidden' : 'Banner live');
                      }}
                      className="w-9 h-9 rounded-xl bg-slate-50 sm:bg-transparent hover:bg-slate-100 flex items-center justify-center"
                    >
                      {banner.active ? (
                        <Eye className="w-4 h-4 text-green-600" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-slate-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => openPromoEditor(banner)}
                      className="inline-flex items-center gap-1 px-3 py-2 sm:p-2 rounded-xl bg-blue-600 sm:bg-transparent text-white sm:text-blue-600 sm:hover:bg-blue-50 text-xs font-semibold"
                    >
                      <Edit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span className="sm:hidden">Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete promo banner "${banner.title}"?`)) {
                          deletePromoBanner(banner.id);
                          toast.success('Promo banner deleted');
                        }
                      }}
                      className="w-9 h-9 rounded-xl bg-red-50 sm:bg-transparent text-red-600 sm:hover:bg-red-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Hero Modal (Bottom Sheet on Mobile) */}
      {heroModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/55 backdrop-blur-sm"
          onClick={() => setHeroModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-xl max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <span className="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                {editingHero ? 'Edit Hero Banner' : 'Create Hero Banner'}
              </h3>
              <button
                type="button"
                onClick={() => setHeroModalOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              id="hero-banner-form"
              onSubmit={saveHero}
              className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4"
            >
              <ImageDropzone
                label="Hero Banner Visual"
                value={heroForm.image}
                onChange={(url) => setHeroForm((f) => ({ ...f, image: url }))}
                presets={STUDIO_BANNER_IMAGES}
                aspect="wide"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Top Badge *</label>
                  <input
                    required
                    value={heroForm.badge}
                    onChange={(e) => setHeroForm((f) => ({ ...f, badge: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Accent Theme</label>
                  <select
                    value={heroForm.accent}
                    onChange={(e) =>
                      setHeroForm((f) => ({
                        ...f,
                        accent: e.target.value as NonNullable<HeroSlide['accent']>,
                      }))
                    }
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-white"
                  >
                    <option value="blue">Royal Blue</option>
                    <option value="christmas">Christmas / Santa Holiday</option>
                    <option value="black-friday">Black Friday</option>
                    <option value="emerald">Emerald Solar</option>
                    <option value="red">Flash Red</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Headline *</label>
                  <input
                    required
                    value={heroForm.title}
                    onChange={(e) => setHeroForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Christmas Mega"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Accent Subtitle *</label>
                  <input
                    required
                    value={heroForm.subtitle}
                    onChange={(e) => setHeroForm((f) => ({ ...f, subtitle: e.target.value }))}
                    placeholder="e.g. Holiday Sale"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Description *</label>
                <textarea
                  required
                  rows={2}
                  value={heroForm.description}
                  onChange={(e) => setHeroForm((f) => ({ ...f, description: e.target.value }))}
                  className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Button Label</label>
                  <input
                    value={heroForm.cta}
                    onChange={(e) => setHeroForm((f) => ({ ...f, cta: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Destination Link</label>
                  <input
                    value={heroForm.ctaLink}
                    onChange={(e) => setHeroForm((f) => ({ ...f, ctaLink: e.target.value }))}
                    placeholder="/products?deal=true"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">
                  Highlight Chips (comma-separated)
                </label>
                <input
                  value={heroForm.specsText}
                  onChange={(e) => setHeroForm((f) => ({ ...f, specsText: e.target.value }))}
                  className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                />
              </div>
            </form>

            <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center gap-2.5 safe-area-pb">
              <button
                type="button"
                onClick={() => setHeroModalOpen(false)}
                className="flex-1 sm:flex-none px-4 py-3 sm:py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="hero-banner-form"
                className="flex-1 sm:flex-none sm:ml-auto px-5 py-3 sm:py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
              >
                {editingHero ? 'Save Slide' : 'Publish Slide'}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Promo Modal (Bottom Sheet on Mobile) */}
      {promoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/55 backdrop-blur-sm"
          onClick={() => setPromoModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-xl max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <span className="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                  {editingPromo ? 'Edit Promo Banner' : 'Create Promo Banner'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              id="promo-banner-form"
              onSubmit={savePromo}
              className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4"
            >
              <ImageDropzone
                label="Banner Fallback Image"
                value={promoForm.image}
                onChange={(url) => setPromoForm((f) => ({ ...f, image: url }))}
                presets={STUDIO_BANNER_IMAGES}
                aspect="wide"
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Badge *</label>
                  <input
                    required
                    value={promoForm.badge}
                    onChange={(e) => setPromoForm((f) => ({ ...f, badge: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Discount Tag</label>
                  <input
                    value={promoForm.discountTag}
                    onChange={(e) => setPromoForm((f) => ({ ...f, discountTag: e.target.value }))}
                    placeholder="UP TO 35% OFF"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Banner Title *</label>
                <input
                  required
                  value={promoForm.title}
                  onChange={(e) => setPromoForm((f) => ({ ...f, title: e.target.value }))}
                  className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Subtitle *</label>
                <textarea
                  required
                  rows={2}
                  value={promoForm.subtitle}
                  onChange={(e) => setPromoForm((f) => ({ ...f, subtitle: e.target.value }))}
                  className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Button Text</label>
                  <input
                    value={promoForm.ctaText}
                    onChange={(e) => setPromoForm((f) => ({ ...f, ctaText: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Link URL</label>
                  <input
                    value={promoForm.ctaLink}
                    onChange={(e) => setPromoForm((f) => ({ ...f, ctaLink: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Theme</label>
                  <select
                    value={promoForm.theme}
                    onChange={(e) =>
                      setPromoForm((f) => ({
                        ...f,
                        theme: e.target.value as PromoBanner['theme'],
                      }))
                    }
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-white"
                  >
                    <option value="christmas">Christmas / Santa Holiday</option>
                    <option value="black-friday">Black Friday Dark</option>
                    <option value="dark-blue">Deep Slate Blue</option>
                    <option value="blue-gradient">Royal Blue</option>
                    <option value="emerald-solar">Emerald Solar</option>
                  </select>
                </div>
              </div>

              {/* Pick Auto-Sliding Products */}
              <div>
                <label className="text-xs font-semibold text-slate-600 block mb-2">
                  Auto-Sliding Featured Products ({promoForm.featuredProductIds.length} selected)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-40 overflow-y-auto border border-slate-200 rounded-2xl p-2.5 bg-slate-50">
                  {products.map((p) => {
                    const checked = promoForm.featuredProductIds.includes(p.id);
                    return (
                      <label
                        key={p.id}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'bg-blue-50 text-blue-700 font-semibold'
                            : 'hover:bg-white text-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFeaturedProduct(p.id)}
                          className="accent-blue-600 w-4 h-4 shrink-0"
                        />
                        <span className="truncate">{p.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </form>

            <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center gap-2.5 safe-area-pb">
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="flex-1 sm:flex-none px-4 py-3 sm:py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="promo-banner-form"
                className="flex-1 sm:flex-none sm:ml-auto px-5 py-3 sm:py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
              >
                {editingPromo ? 'Save Banner' : 'Publish Banner'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

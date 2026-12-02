import { useState } from 'react';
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
import type { HeroSlide, PromoBanner } from '../../types';
import { toast } from 'sonner';

const BANNER_IMAGES = [
  { label: 'Christmas Santa', url: '/images/hero/christmas-santa-tech.jpg' },
  { label: 'OLED Smart TV', url: '/images/products/smart-tv-oled.jpg' },
  { label: 'Solar Inverter', url: '/images/products/solar-inverter-home.jpg' },
  { label: 'Solar Station', url: '/images/products/solar-station-kit.jpg' },
  { label: 'Wi-Fi 6 Router', url: '/images/products/wifi-router-ax.jpg' },
  { label: '5G CPE Router', url: '/images/products/router-5g-cpe.jpg' },
  { label: 'Galaxy S24 Hero', url: '/images/hero/hero-samsung.jpg' },
  { label: 'iPhone Hero', url: '/images/hero/hero-iphone.jpg' },
  { label: 'MacBook Hero', url: '/images/hero/hero-laptop.jpg' },
];

export function BannerManager() {
  const {
    heroSlides,
    promoBanners,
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

  // Hero form state
  const [heroForm, setHeroForm] = useState({
    badge: 'BLACK FRIDAY LIVE',
    title: '',
    subtitle: '',
    description: '',
    cta: 'Shop Now',
    ctaLink: '/products?blackfriday=true',
    image: '/images/products/smart-tv-oled.jpg',
    accent: 'blue' as NonNullable<HeroSlide['accent']>,
    specsText: 'Up to 35% Off, Free Delivery ₦200k+, Verified Warranty',
    active: true,
  });

  // Promo form state
  const [promoForm, setPromoForm] = useState({
    badge: 'SPECIAL CAMPAIGN',
    discountTag: 'UP TO 30% OFF',
    title: '',
    subtitle: '',
    ctaText: 'Shop Deals',
    ctaLink: '/products?blackfriday=true',
    image: '/images/products/solar-station-kit.jpg',
    theme: 'black-friday' as PromoBanner['theme'],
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
        badge: 'BLACK FRIDAY EXCLUSIVE',
        title: 'Black Friday',
        subtitle: 'Up to 40% Off',
        description: 'Unbeatable deals across Smart TVs, Solar Backup Kits, and 5G Routers.',
        cta: 'Shop Black Friday',
        ctaLink: '/products?blackfriday=true',
        image: '/images/products/smart-tv-oled.jpg',
        accent: 'black-friday',
        specsText: 'Up to 40% Off, Free Delivery ₦200k+, Original Warranty',
        active: true,
      });
    }
    setHeroModalOpen(true);
  };

  const saveHero = (e: React.FormEvent) => {
    e.preventDefault();
    const specs = heroForm.specsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((label) => ({ label, value: '' }));

    const payload: Omit<HeroSlide, 'id'> = {
      badge: heroForm.badge.trim(),
      title: heroForm.title.trim(),
      subtitle: heroForm.subtitle.trim(),
      description: heroForm.description.trim(),
      cta: heroForm.cta.trim() || 'Shop Now',
      ctaLink: heroForm.ctaLink.trim() || '/products',
      image: heroForm.image.trim(),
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
      toast.success('New hero banner added to storefront');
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
        image: banner.image || '/images/products/solar-station-kit.jpg',
        theme: banner.theme,
        placement: banner.placement,
        active: banner.active,
      });
    } else {
      setEditingPromo(null);
      setPromoForm({
        badge: 'BLACK FRIDAY FLASH',
        discountTag: 'SAVE 35%',
        title: 'Black Friday Home Tech Event',
        subtitle: 'Limited stock on 4K Smart TVs, 24/7 Lithium Solar Kits, and 5G Wi-Fi Routers.',
        ctaText: 'Shop Black Friday',
        ctaLink: '/products?blackfriday=true',
        image: '/images/products/smart-tv-uhd.jpg',
        theme: 'black-friday',
        placement: 'after-categories',
        active: true,
      });
    }
    setPromoModalOpen(true);
  };

  const savePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<PromoBanner, 'id'> = {
      badge: promoForm.badge.trim(),
      discountTag: promoForm.discountTag.trim() || undefined,
      title: promoForm.title.trim(),
      subtitle: promoForm.subtitle.trim(),
      ctaText: promoForm.ctaText.trim() || 'Explore',
      ctaLink: promoForm.ctaLink.trim() || '/products',
      image: promoForm.image.trim() || undefined,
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
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-extrabold text-slate-900 text-xl">Banners & Hero Studio</h2>
            <p className="text-xs text-slate-500">
              Create, customize, reorder, or launch Black Friday hero slides and promo banners live.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (subTab === 'hero' ? openHeroEditor() : openPromoEditor())}
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              {subTab === 'hero' ? 'New Hero Slide' : 'New Promo Banner'}
            </button>
          </div>
        </div>

        {/* Subtabs */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-5">
          <button
            type="button"
            onClick={() => setSubTab('hero')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              subTab === 'hero'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Hero Carousel Slides ({heroSlides.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('promo')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              subTab === 'promo'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
            }`}
          >
            Promotional Banners ({promoBanners.length})
          </button>
        </div>

        {/* Hero Slides List */}
        {subTab === 'hero' && (
          <div className="space-y-3">
            {heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl border transition-all ${
                  slide.active !== false
                    ? 'bg-white border-slate-200/80'
                    : 'bg-slate-50 border-slate-200/50 opacity-65'
                }`}
              >
                <div className="w-full sm:w-28 h-20 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0">
                  <SmartImage
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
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
                  <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{slide.description}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveHeroSlide(slide.id, 'up')}
                    aria-label="Move slide up"
                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === heroSlides.length - 1}
                    onClick={() => moveHeroSlide(slide.id, 'down')}
                    aria-label="Move slide down"
                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30"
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
                    className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                  >
                    {slide.active !== false ? (
                      <Eye className="w-4 h-4 text-green-600" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openHeroEditor(slide)}
                    aria-label="Edit hero slide"
                    className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                  >
                    <Edit2 className="w-4 h-4" />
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
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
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
                    <div className="w-20 h-20 rounded-xl bg-slate-50 border border-slate-100 p-1.5 shrink-0">
                      <SmartImage
                        src={banner.image}
                        alt={banner.title}
                        className="w-full h-full object-contain"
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
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        updatePromoBanner(banner.id, { active: !banner.active });
                        toast.success(banner.active ? 'Banner hidden' : 'Banner live');
                      }}
                      className="p-1.5 rounded-lg hover:bg-slate-100"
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
                      className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete promo banner "${banner.title}"?`)) {
                          deletePromoBanner(banner.id);
                          toast.success('Promo banner deleted');
                        }
                      }}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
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

      {/* Hero Modal */}
      {heroModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">
                {editingHero ? 'Edit Hero Banner' : 'Create Hero Banner'}
              </h3>
              <button
                type="button"
                onClick={() => setHeroModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={saveHero} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Top Badge *</label>
                  <input
                    required
                    value={heroForm.badge}
                    onChange={(e) => setHeroForm((f) => ({ ...f, badge: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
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
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white"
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
                    placeholder="e.g. Black Friday"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Accent Subtitle *</label>
                  <input
                    required
                    value={heroForm.subtitle}
                    onChange={(e) => setHeroForm((f) => ({ ...f, subtitle: e.target.value }))}
                    placeholder="e.g. Mega Tech Drop"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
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
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Destination Link</label>
                  <input
                    value={heroForm.ctaLink}
                    onChange={(e) => setHeroForm((f) => ({ ...f, ctaLink: e.target.value }))}
                    placeholder="/products?blackfriday=true"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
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
                  className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">Banner Image</label>
                <input
                  required
                  value={heroForm.image}
                  onChange={(e) => setHeroForm((f) => ({ ...f, image: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
                <div className="flex flex-wrap gap-1.5">
                  {BANNER_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setHeroForm((f) => ({ ...f, image: img.url }))}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        heroForm.image === img.url
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setHeroModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
                >
                  {editingHero ? 'Save Slide' : 'Publish Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Promo Modal */}
      {promoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-lg">
                  {editingPromo ? 'Edit Promo Banner' : 'Create Promo Banner'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={savePromo} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Badge *</label>
                  <input
                    required
                    value={promoForm.badge}
                    onChange={(e) => setPromoForm((f) => ({ ...f, badge: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Discount Tag</label>
                  <input
                    value={promoForm.discountTag}
                    onChange={(e) => setPromoForm((f) => ({ ...f, discountTag: e.target.value }))}
                    placeholder="e.g. UP TO 35% OFF"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Banner Title *</label>
                <input
                  required
                  value={promoForm.title}
                  onChange={(e) => setPromoForm((f) => ({ ...f, title: e.target.value }))}
                  className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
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
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Link URL</label>
                  <input
                    value={promoForm.ctaLink}
                    onChange={(e) => setPromoForm((f) => ({ ...f, ctaLink: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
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
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="christmas">Christmas / Santa Holiday</option>
                    <option value="black-friday">Black Friday Dark</option>
                    <option value="dark-blue">Deep Slate Blue</option>
                    <option value="blue-gradient">Royal Blue</option>
                    <option value="emerald-solar">Emerald Solar</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">Visual Image</label>
                <input
                  value={promoForm.image}
                  onChange={(e) => setPromoForm((f) => ({ ...f, image: e.target.value }))}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                />
                <div className="flex flex-wrap gap-1.5">
                  {BANNER_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setPromoForm((f) => ({ ...f, image: img.url }))}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        promoForm.image === img.url
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {img.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPromoModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
                >
                  {editingPromo ? 'Save Banner' : 'Publish Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

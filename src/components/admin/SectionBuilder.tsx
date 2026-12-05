import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Layers,
  X,
  Sparkles,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { sanitizeText, sanitizeUrl } from '../../lib/security';
import type { SectionFilterMode, StorefrontSection } from '../../types';
import { toast } from 'sonner';

export function SectionBuilder() {
  const {
    sections,
    categories,
    products,
    addSection,
    updateSection,
    deleteSection,
    moveSection,
  } = useData();

  const sortedSections = useMemo(
    () => [...sections].sort((a, b) => a.order - b.order),
    [sections]
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StorefrontSection | null>(null);

  const [form, setForm] = useState({
    title: '',
    eyebrow: '',
    subtitle: '',
    filterMode: 'category' as SectionFilterMode,
    filterValue: 'Solar & Power',
    productIds: [] as string[],
    maxItems: 8,
    ctaText: 'View all',
    ctaLink: '/products',
    theme: 'light' as NonNullable<StorefrontSection['theme']>,
    visible: true,
  });

  const openEditor = (section?: StorefrontSection) => {
    if (section) {
      setEditing(section);
      setForm({
        title: section.title,
        eyebrow: section.eyebrow || '',
        subtitle: section.subtitle || '',
        filterMode: section.filterMode || 'category',
        filterValue: section.filterValue || categories[0]?.name || 'Smartphones',
        productIds: section.productIds || [],
        maxItems: section.maxItems || 8,
        ctaText: section.ctaText || 'View all',
        ctaLink: section.ctaLink || '/products',
        theme: section.theme || 'light',
        visible: section.visible,
      });
    } else {
      setEditing(null);
      setForm({
        title: 'Solar & Backup Power Hub',
        eyebrow: '24/7 Clean Energy',
        subtitle: 'Silent lithium power stations and hybrid home solar inverters',
        filterMode: 'category',
        filterValue: 'Solar & Power',
        productIds: [],
        maxItems: 4,
        ctaText: 'Shop Solar',
        ctaLink: '/products?category=Solar%20%26%20Power',
        theme: 'blue-tint',
        visible: true,
      });
    }
    setModalOpen(true);
  };

  const toggleManualProduct = (id: string) => {
    setForm((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(id)
        ? prev.productIds.filter((pid) => pid !== id)
        : [...prev.productIds, id],
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const safeTitle = sanitizeText(form.title, 90);
    const safeEyebrow = sanitizeText(form.eyebrow, 50) || undefined;
    const safeSubtitle = sanitizeText(form.subtitle, 220) || undefined;
    const safeCtaText = sanitizeText(form.ctaText, 40) || 'View all';
    const safeCtaLink = sanitizeUrl(form.ctaLink, '/products');

    if (editing) {
      updateSection(editing.id, {
        title: safeTitle,
        eyebrow: safeEyebrow,
        subtitle: safeSubtitle,
        visible: form.visible,
        ...(editing.type === 'custom-collection'
          ? {
              filterMode: form.filterMode,
              filterValue: sanitizeText(form.filterValue, 60),
              productIds: form.productIds,
              maxItems: form.maxItems,
              ctaText: safeCtaText,
              ctaLink: safeCtaLink,
              theme: form.theme,
            }
          : {}),
      });
      toast.success(`Updated section "${safeTitle}"`);
    } else {
      addSection({
        type: 'custom-collection',
        title: safeTitle,
        eyebrow: safeEyebrow,
        subtitle: safeSubtitle,
        visible: form.visible,
        filterMode: form.filterMode,
        filterValue: sanitizeText(form.filterValue, 60),
        productIds: form.productIds,
        maxItems: form.maxItems,
        ctaText: safeCtaText,
        ctaLink: safeCtaLink,
        theme: form.theme,
      });
      toast.success(`Created new storefront section "${safeTitle}"`);
    }
    setModalOpen(false);
  };

  const applyTemplate = (preset: 'black-friday' | 'tvs' | 'wifi' | 'solar') => {
    const map = {
      'black-friday': {
        title: 'Black Friday Doorbusters',
        eyebrow: 'Limited Seasonal Drop',
        subtitle: 'Biggest markdowns of the year across every department',
        filterMode: 'black-friday' as SectionFilterMode,
        filterValue: '',
        ctaText: 'Shop Black Friday',
        ctaLink: '/products?blackfriday=true',
        theme: 'black-friday' as const,
      },
      tvs: {
        title: '4K OLED & Smart TVs',
        eyebrow: 'Home Cinema',
        subtitle: 'Ultra-slim Google TV, OLED, and QLED screens from LG, Samsung & Hisense',
        filterMode: 'category' as SectionFilterMode,
        filterValue: 'TVs & Audio',
        ctaText: 'All TVs',
        ctaLink: '/products?category=TVs%20%26%20Audio',
        theme: 'light' as const,
      },
      wifi: {
        title: '5G & Wi-Fi 6 Routers',
        eyebrow: 'High-Speed Broadband',
        subtitle: 'Unlocked 5G CPE towers, mesh kits, and pocket routers',
        filterMode: 'category' as SectionFilterMode,
        filterValue: 'Wi-Fi & Networking',
        ctaText: 'Shop Routers',
        ctaLink: '/products?category=Wi-Fi%20%26%20Networking',
        theme: 'blue-tint' as const,
      },
      solar: {
        title: '24/7 Solar & Inverter Backup',
        eyebrow: 'Clean Power',
        subtitle: 'Portable lithium power stations and hybrid home solar kits',
        filterMode: 'category' as SectionFilterMode,
        filterValue: 'Solar & Power',
        ctaText: 'Shop Solar',
        ctaLink: '/products?category=Solar%20%26%20Power',
        theme: 'dark' as const,
      },
    }[preset];

    setForm((prev) => ({ ...prev, ...map }));
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 mb-5">
        <div>
          <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl">
            Storefront Sections ({sortedSections.length})
          </h2>
          <p className="text-xs text-slate-500">
            Reorder homepage blocks, edit headings, toggle visibility, or create new sections.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor()}
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 sm:py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" /> Create New Section
        </button>
      </div>

      <div className="space-y-2.5">
        {sortedSections.map((section, idx) => {
          const isCustom = section.type === 'custom-collection';
          return (
            <div
              key={section.id}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border transition-all ${
                section.visible
                  ? 'bg-white border-slate-200/80'
                  : 'bg-slate-50 border-slate-200/50 opacity-60'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                  {idx + 1}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="font-bold text-slate-900 text-sm truncate">
                      {section.title}
                    </h3>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isCustom
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isCustom ? `Custom · ${section.filterMode}` : 'Core'}
                    </span>
                    {!section.visible && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {section.subtitle ||
                      (section.filterValue
                        ? `Showing products from ${section.filterValue}`
                        : `Type: ${section.type}`)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-1.5 pt-2.5 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(section.id, 'up')}
                    aria-label="Move section up"
                    className="w-9 h-9 rounded-xl bg-slate-50 sm:bg-transparent text-slate-500 hover:bg-slate-100 disabled:opacity-30 flex items-center justify-center"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sortedSections.length - 1}
                    onClick={() => moveSection(section.id, 'down')}
                    aria-label="Move section down"
                    className="w-9 h-9 rounded-xl bg-slate-50 sm:bg-transparent text-slate-500 hover:bg-slate-100 disabled:opacity-30 flex items-center justify-center"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateSection(section.id, { visible: !section.visible });
                      toast.success(
                        section.visible
                          ? `Hidden "${section.title}"`
                          : `Showing "${section.title}" on homepage`
                      );
                    }}
                    aria-label="Toggle section visibility"
                    className="w-9 h-9 rounded-xl bg-slate-50 sm:bg-transparent hover:bg-slate-100 flex items-center justify-center"
                  >
                    {section.visible ? (
                      <Eye className="w-4 h-4 text-green-600" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditor(section)}
                    aria-label={`Edit ${section.title}`}
                    className="inline-flex items-center gap-1 px-3 py-2 sm:p-2 rounded-xl bg-blue-600 sm:bg-transparent text-white sm:text-blue-600 sm:hover:bg-blue-50 text-xs font-semibold"
                  >
                    <Edit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span className="sm:hidden">Edit</span>
                  </button>
                  {isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete custom section "${section.title}"?`)) {
                          deleteSection(section.id);
                          toast.success('Section deleted');
                        }
                      }}
                      aria-label={`Delete ${section.title}`}
                      className="w-9 h-9 rounded-xl bg-red-50 sm:bg-transparent text-red-600 sm:hover:bg-red-50 flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Bottom-Sheet Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/55 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden"
          >
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <span className="w-10 h-1 rounded-full bg-slate-200" />
            </div>

            <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100">
              <div className="flex items-center gap-2 min-w-0">
                <Layers className="w-4 h-4 text-blue-600 shrink-0" />
                <h3 className="font-bold text-slate-900 text-base sm:text-lg truncate">
                  {editing ? `Edit "${editing.title}"` : 'Create Storefront Section'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              id="section-builder-form"
              onSubmit={handleSave}
              className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4"
            >
              {!editing && (
                <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-blue-600" /> Quick Section Templates
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyTemplate('black-friday')}
                      className="px-3 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800"
                    >
                      Black Friday
                    </button>
                    <button
                      type="button"
                      onClick={() => applyTemplate('tvs')}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:border-blue-400"
                    >
                      Smart TVs
                    </button>
                    <button
                      type="button"
                      onClick={() => applyTemplate('solar')}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:border-blue-400"
                    >
                      Solar & Backup Power
                    </button>
                    <button
                      type="button"
                      onClick={() => applyTemplate('wifi')}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:border-blue-400"
                    >
                      5G & Wi-Fi Routers
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Section Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Eyebrow / Tag</label>
                  <input
                    value={form.eyebrow}
                    onChange={(e) => setForm((f) => ({ ...f, eyebrow: e.target.value }))}
                    placeholder="e.g. Seasonal Drop"
                    className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600">Subtitle</label>
                <input
                  value={form.subtitle}
                  onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                  placeholder="Short description shown under the title"
                  className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                />
              </div>

              {(!editing || editing.type === 'custom-collection') && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-600">Product Rule</label>
                      <select
                        value={form.filterMode}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            filterMode: e.target.value as SectionFilterMode,
                          }))
                        }
                        className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-white"
                      >
                        <option value="category">By Category</option>
                        <option value="black-friday">Black Friday Items</option>
                        <option value="flash-deal">Flash Deal Items</option>
                        <option value="new">New Arrivals</option>
                        <option value="brand">By Brand</option>
                        <option value="manual">Hand-Picked Products</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600">Surface Theme</label>
                      <select
                        value={form.theme}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            theme: e.target.value as NonNullable<StorefrontSection['theme']>,
                          }))
                        }
                        className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-white"
                      >
                        <option value="light">Clean Light</option>
                        <option value="blue-tint">Soft Blue Tint</option>
                        <option value="black-friday">Black Friday Dark</option>
                        <option value="dark">Deep Slate Dark</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600">Max Products</label>
                      <select
                        value={form.maxItems}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, maxItems: Number(e.target.value) }))
                        }
                        className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-white"
                      >
                        <option value={4}>4 Items</option>
                        <option value={8}>8 Items</option>
                        <option value={12}>12 Items</option>
                      </select>
                    </div>
                  </div>

                  {form.filterMode === 'category' && (
                    <div>
                      <label className="text-xs font-semibold text-slate-600">Category</label>
                      <select
                        value={form.filterValue}
                        onChange={(e) => setForm((f) => ({ ...f, filterValue: e.target.value }))}
                        className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-white"
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {form.filterMode === 'brand' && (
                    <div>
                      <label className="text-xs font-semibold text-slate-600">Brand Name</label>
                      <input
                        value={form.filterValue}
                        onChange={(e) => setForm((f) => ({ ...f, filterValue: e.target.value }))}
                        placeholder="e.g. Samsung, LG, EcoWatt, TP-Link"
                        className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                      />
                    </div>
                  )}

                  {form.filterMode === 'manual' && (
                    <div>
                      <label className="text-xs font-semibold text-slate-600 block mb-2">
                        Pick Products ({form.productIds.length} selected)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto border border-slate-200 rounded-2xl p-3 bg-slate-50">
                        {products.map((p) => {
                          const checked = form.productIds.includes(p.id);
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
                                onChange={() => toggleManualProduct(p.id)}
                                className="accent-blue-600 w-4 h-4 shrink-0"
                              />
                              <span className="truncate">{p.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-600">CTA Button Text</label>
                      <input
                        value={form.ctaText}
                        onChange={(e) => setForm((f) => ({ ...f, ctaText: e.target.value }))}
                        className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600">CTA Link</label>
                      <input
                        value={form.ctaLink}
                        onChange={(e) => setForm((f) => ({ ...f, ctaLink: e.target.value }))}
                        className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
                      />
                    </div>
                  </div>
                </>
              )}
            </form>

            <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center gap-2.5 safe-area-pb">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 sm:flex-none px-4 py-3 sm:py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="section-builder-form"
                className="flex-1 sm:flex-none sm:ml-auto px-5 py-3 sm:py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700"
              >
                {editing ? 'Save Section' : 'Publish Section'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

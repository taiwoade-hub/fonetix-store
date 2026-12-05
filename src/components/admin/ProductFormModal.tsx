import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Sparkles, Zap, Tag } from 'lucide-react';
import type { Product } from '../../types';
import { useData } from '../../context/DataContext';
import { ImageDropzone } from './ImageDropzone';
import { STUDIO_PRODUCT_IMAGES } from './studioImages';
import { sanitizeImageSrc, sanitizeText } from '../../lib/security';
import { toast } from 'sonner';

interface Props {
  product?: Product;
  onClose: () => void;
}

export function ProductFormModal({ product, onClose }: Props) {
  const { addProduct, updateProduct, categories } = useData();
  const isEditing = !!product;

  const [formData, setFormData] = useState({
    name: product?.name || '',
    brand: product?.brand || '',
    category: product?.category || categories[0]?.name || 'Smartphones',
    price: product?.price || 0,
    originalPrice: product?.originalPrice || 0,
    stock: product?.stock ?? 10,
    image: product?.image || '/images/products/smart-tv-oled.webp',
    description: product?.description || '',
    badge: product?.badge || '',
    isBlackFriday: Boolean(product?.isBlackFriday),
    isFlashDeal: Boolean(product?.isFlashDeal),
    isNew: product ? Boolean(product.isNew) : true,
    specDisplay: product?.specs?.display || '',
    specStorage: product?.specs?.storage || '',
    specPower: product?.specs?.power || '',
    specConnectivity: product?.specs?.connectivity || '',
    specBattery: product?.specs?.battery || '',
    specProcessor: product?.specs?.processor || '',
  });

  const computedDiscount =
    formData.originalPrice > formData.price && formData.price > 0
      ? Math.round(((formData.originalPrice - formData.price) / formData.originalPrice) * 100)
      : undefined;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === 'price' || name === 'originalPrice' || name === 'stock'
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeImage = sanitizeImageSrc(formData.image, '');
    if (!safeImage) {
      toast.error('Please upload or choose a valid product photo');
      return;
    }

    const specs: Product['specs'] = {
      ...(product?.specs || {}),
      ...(formData.specDisplay ? { display: sanitizeText(formData.specDisplay, 60) } : {}),
      ...(formData.specStorage ? { storage: sanitizeText(formData.specStorage, 40) } : {}),
      ...(formData.specPower ? { power: sanitizeText(formData.specPower, 50) } : {}),
      ...(formData.specConnectivity ? { connectivity: sanitizeText(formData.specConnectivity, 60) } : {}),
      ...(formData.specBattery ? { battery: sanitizeText(formData.specBattery, 40) } : {}),
      ...(formData.specProcessor ? { processor: sanitizeText(formData.specProcessor, 60) } : {}),
    };

    const payload = {
      name: sanitizeText(formData.name, 100),
      brand: sanitizeText(formData.brand, 50),
      category: sanitizeText(formData.category, 50),
      price: Math.max(0, formData.price),
      originalPrice:
        formData.originalPrice > formData.price ? formData.originalPrice : undefined,
      discount: computedDiscount,
      stock: Math.max(0, formData.stock),
      image: safeImage,
      images: product?.images?.includes(safeImage) ? product.images : [safeImage],
      description: sanitizeText(formData.description, 600),
      badge:
        sanitizeText(formData.badge, 30) ||
        (formData.isBlackFriday ? 'Black Friday' : undefined),
      isBlackFriday: formData.isBlackFriday,
      isFlashDeal: formData.isFlashDeal,
      isNew: formData.isNew,
      specs,
    };

    if (isEditing && product) {
      updateProduct(product.id, payload);
      toast.success(`Updated "${payload.name}"`);
    } else {
      addProduct({
        ...payload,
        rating: 4.8,
        reviews: 12,
        sold: 0,
      });
      toast.success(`Created "${payload.name}"`);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-slate-900/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl w-full sm:max-w-2xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[90vh] border border-slate-200/80"
      >
        {/* Mobile Sheet Grabber */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-slate-200" />
        </div>

        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {isEditing ? 'Edit Product & Campaigns' : 'Add New Product'}
            </h2>
            <p className="text-xs text-slate-500">
              Updates sync immediately to the live storefront.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          <form id="product-form" onSubmit={handleSubmit} className="space-y-5">
            {/* Drag & Drop Image Upload + Visual Gallery */}
            <ImageDropzone
              label="Product Image"
              value={formData.image}
              onChange={(url) => setFormData((prev) => ({ ...prev, image: url }))}
              presets={STUDIO_PRODUCT_IMAGES}
              aspect="square"
            />

            {/* Campaign Flags */}
            <div className="bg-slate-50 rounded-2xl p-3.5 sm:p-4 border border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Promotions & Badges
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({
                      ...p,
                      isBlackFriday: !p.isBlackFriday,
                      badge: !p.isBlackFriday && !p.badge ? 'Black Friday' : p.badge,
                    }))
                  }
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                    formData.isBlackFriday
                      ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Sparkles
                    className={`w-3.5 h-3.5 shrink-0 ${
                      formData.isBlackFriday ? 'text-blue-400' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">Black Friday</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, isFlashDeal: !p.isFlashDeal }))}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                    formData.isFlashDeal
                      ? 'bg-red-500 text-white border-red-500 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Flash Deal</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, isNew: !p.isNew }))}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-bold border transition-all ${
                    formData.isNew
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">New</span>
                </button>
              </div>
            </div>

            {/* Core Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Product Name *</label>
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm focus:outline-none focus:border-blue-500"
                  placeholder='e.g. LG 65" OLED 4K Smart TV'
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Brand *</label>
                <input
                  required
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="e.g. LG, EcoWatt, TP-Link"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm focus:outline-none focus:border-blue-500 bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Custom Badge</label>
                <input
                  type="text"
                  name="badge"
                  value={formData.badge}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="e.g. Black Friday, Best Seller, Hot"
                />
              </div>
            </div>

            {/* Pricing & Stock */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Sale Price (₦) *</label>
                <input
                  required
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">
                  Original (₦){' '}
                  {computedDiscount ? (
                    <span className="text-red-500 font-bold">(-{computedDiscount}%)</span>
                  ) : null}
                </label>
                <input
                  type="number"
                  name="originalPrice"
                  value={formData.originalPrice}
                  onChange={handleChange}
                  min="0"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1 col-span-2 sm:col-span-1">
                <label className="text-xs font-semibold text-slate-600">Stock Units *</label>
                <input
                  required
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Key Specs */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Key Specifications (optional)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  name="specDisplay"
                  value={formData.specDisplay}
                  onChange={handleChange}
                  placeholder='Display (65" 4K OLED)'
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specConnectivity"
                  value={formData.specConnectivity}
                  onChange={handleChange}
                  placeholder="Wi-Fi 6 / 5G"
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specPower"
                  value={formData.specPower}
                  onChange={handleChange}
                  placeholder="Power (2000W Solar)"
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specStorage"
                  value={formData.specStorage}
                  onChange={handleChange}
                  placeholder="Storage (256GB)"
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specBattery"
                  value={formData.specBattery}
                  onChange={handleChange}
                  placeholder="Battery (2048Wh)"
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specProcessor"
                  value={formData.specProcessor}
                  onChange={handleChange}
                  placeholder="Processor / Chip"
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">Description *</label>
              <textarea
                required
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 resize-none"
                placeholder="Write a clear summary of features and benefits..."
              />
            </div>
          </form>
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center gap-2.5 safe-area-pb">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 sm:flex-none px-4 py-3 sm:py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="product-form"
            className="flex-1 sm:flex-none sm:ml-auto px-6 py-3 sm:py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-xs"
          >
            {isEditing ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

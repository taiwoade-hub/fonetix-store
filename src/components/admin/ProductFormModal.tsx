import { useState } from 'react';
import { X, Sparkles, Zap, Tag } from 'lucide-react';
import type { Product } from '../../types';
import { useData } from '../../context/DataContext';
import { SmartImage } from '../SmartImage';
import { toast } from 'sonner';

interface Props {
  product?: Product;
  onClose: () => void;
}

const IMAGE_PRESETS = [
  { label: 'OLED Smart TV', url: '/images/products/smart-tv-oled.jpg' },
  { label: '4K UHD TV', url: '/images/products/smart-tv-uhd.jpg' },
  { label: 'Solar Station', url: '/images/products/solar-station-kit.jpg' },
  { label: 'Solar Inverter', url: '/images/products/solar-inverter-home.jpg' },
  { label: 'Wi-Fi 6 Router', url: '/images/products/wifi-router-ax.jpg' },
  { label: '5G CPE Router', url: '/images/products/router-5g-cpe.jpg' },
  { label: 'iPhone Black', url: '/images/products/iphone-black.jpg' },
  { label: 'Android Flagship', url: '/images/products/android-1.jpg' },
  { label: 'Foldable Phone', url: '/images/products/fold-phone.jpg' },
  { label: 'Gaming Laptop', url: '/images/products/gaming-laptop.jpg' },
  { label: 'Headphones', url: '/images/products/headphones.jpg' },
  { label: 'Power Bank', url: '/images/products/powerbank.jpg' },
];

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
    image: product?.image || '/images/products/smart-tv-oled.jpg',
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
    const specs: Product['specs'] = {
      ...(product?.specs || {}),
      ...(formData.specDisplay ? { display: formData.specDisplay } : {}),
      ...(formData.specStorage ? { storage: formData.specStorage } : {}),
      ...(formData.specPower ? { power: formData.specPower } : {}),
      ...(formData.specConnectivity ? { connectivity: formData.specConnectivity } : {}),
      ...(formData.specBattery ? { battery: formData.specBattery } : {}),
      ...(formData.specProcessor ? { processor: formData.specProcessor } : {}),
    };

    const payload = {
      name: formData.name.trim(),
      brand: formData.brand.trim(),
      category: formData.category,
      price: formData.price,
      originalPrice:
        formData.originalPrice > formData.price ? formData.originalPrice : undefined,
      discount: computedDiscount,
      stock: formData.stock,
      image: formData.image.trim(),
      images: product?.images?.includes(formData.image.trim())
        ? product.images
        : [formData.image.trim()],
      description: formData.description.trim(),
      badge: formData.badge.trim() || (formData.isBlackFriday ? 'Black Friday' : undefined),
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh] border border-slate-200/80">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {isEditing ? 'Edit Product & Campaigns' : 'Create New Product'}
            </h2>
            <p className="text-xs text-slate-500">
              Changes reflect immediately across the storefront.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <form id="product-form" onSubmit={handleSubmit} className="space-y-5">
            {/* Campaign Flags */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Promotions & Badges
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({
                      ...p,
                      isBlackFriday: !p.isBlackFriday,
                      badge: !p.isBlackFriday && !p.badge ? 'Black Friday' : p.badge,
                    }))
                  }
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    formData.isBlackFriday
                      ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Sparkles
                    className={`w-3.5 h-3.5 ${
                      formData.isBlackFriday ? 'text-blue-400' : 'text-slate-400'
                    }`}
                  />
                  Black Friday
                </button>

                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, isFlashDeal: !p.isFlashDeal }))}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    formData.isFlashDeal
                      ? 'bg-red-500 text-white border-red-500 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  Flash Deal
                </button>

                <button
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, isNew: !p.isNew }))}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold border transition-all ${
                    formData.isNew
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5" />
                  New Arrival
                </button>
              </div>
            </div>

            {/* Core Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Product Name *</label>
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="e.g. LG 65&quot; OLED 4K Smart TV"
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
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="e.g. LG, EcoWatt, TP-Link"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500 bg-white"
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
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="e.g. Black Friday, Best Seller, Hot"
                />
              </div>
            </div>

            {/* Pricing & Stock */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Sale Price (₦) *</label>
                <input
                  required
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">
                  Original Price (₦){' '}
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
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Optional strikethrough"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">Stock Units *</label>
                <input
                  required
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Image Picker + Preview */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-600">Product Image</label>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 p-1.5 shrink-0">
                  <SmartImage
                    src={formData.image}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                </div>
                <input
                  required
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  className="flex-1 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                  placeholder="/images/products/..."
                />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, image: preset.url }))}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      formData.image === preset.url
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Key Specs */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                Key Specifications (optional)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  name="specDisplay"
                  value={formData.specDisplay}
                  onChange={handleChange}
                  placeholder="Display (e.g. 65&quot; 4K OLED)"
                  className="border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specConnectivity"
                  value={formData.specConnectivity}
                  onChange={handleChange}
                  placeholder="Connectivity (e.g. Wi-Fi 6 / 5G)"
                  className="border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specPower"
                  value={formData.specPower}
                  onChange={handleChange}
                  placeholder="Power (e.g. 2000W Solar)"
                  className="border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specStorage"
                  value={formData.specStorage}
                  onChange={handleChange}
                  placeholder="Storage (e.g. 256GB)"
                  className="border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specBattery"
                  value={formData.specBattery}
                  onChange={handleChange}
                  placeholder="Battery (e.g. 2048Wh)"
                  className="border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                />
                <input
                  type="text"
                  name="specProcessor"
                  value={formData.specProcessor}
                  onChange={handleChange}
                  placeholder="Processor / Chip"
                  className="border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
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

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="product-form"
            className="px-6 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition-colors shadow-xs"
          >
            {isEditing ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  );
}

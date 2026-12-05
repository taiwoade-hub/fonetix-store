import { useState, useMemo } from 'react';
import { Edit2, Trash2, Plus, Search, Sparkles, Zap, PackagePlus } from 'lucide-react';
import type { Product } from '../../types';
import { ProductFormModal } from './ProductFormModal';
import { useData } from '../../context/DataContext';
import { SmartImage } from '../SmartImage';
import { formatPrice } from '../../lib/format';
import { toast } from 'sonner';

type ProductFilter = 'all' | 'black-friday' | 'flash-deal' | 'low-stock';

export function ProductList() {
  const { products, categories, updateProduct, deleteProduct } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [campaignFilter, setCampaignFilter] = useState<ProductFilter>('all');

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (campaignFilter === 'black-friday' && !p.isBlackFriday) return false;
      if (campaignFilter === 'flash-deal' && !p.isFlashDeal) return false;
      if (campaignFilter === 'low-stock' && p.stock > 8) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, categoryFilter, campaignFilter, query]);

  const handleAdd = () => {
    setEditingProduct(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = (product: Product) => {
    if (window.confirm(`Delete "${product.name}"?`)) {
      deleteProduct(product.id);
      toast.success('Product deleted');
    }
  };

  const toggleBlackFriday = (product: Product) => {
    const next = !product.isBlackFriday;
    updateProduct(product.id, {
      isBlackFriday: next,
      badge: next ? 'Black Friday' : product.badge === 'Black Friday' ? undefined : product.badge,
    });
    toast.success(
      next ? `${product.name} added to Black Friday` : `${product.name} removed from Black Friday`
    );
  };

  const toggleFlashDeal = (product: Product) => {
    const next = !product.isFlashDeal;
    updateProduct(product.id, { isFlashDeal: next });
    toast.success(
      next ? `${product.name} added to Flash Deals` : `${product.name} removed from Flash Deals`
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 mb-5">
        <div>
          <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl">
            Products & Campaigns ({filtered.length})
          </h2>
          <p className="text-xs text-slate-500">
            Drag-and-drop product images, edit details, and toggle deals anywhere.
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 sm:py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row gap-2.5 sm:gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search products, brands..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:border-blue-500"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:outline-none focus:border-blue-500"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {[
            { id: 'all' as ProductFilter, label: 'All' },
            { id: 'black-friday' as ProductFilter, label: 'Black Friday' },
            { id: 'flash-deal' as ProductFilter, label: 'Flash Deals' },
            { id: 'low-stock' as ProductFilter, label: 'Low Stock' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCampaignFilter(tab.id)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                campaignFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Touch-Friendly Card List */}
      <div className="md:hidden space-y-3">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 space-y-3"
          >
            <div className="flex gap-3">
              <div className="w-16 h-16 rounded-xl bg-white border border-slate-100 p-1.5 shrink-0">
                <SmartImage
                  src={product.image}
                  alt={product.name}
                  width={64}
                  height={64}
                  sizes="80px"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 truncate">
                    {product.brand} · {product.category}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                      product.stock > 8
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {product.stock} left
                  </span>
                </div>
                <p className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 mt-0.5">
                  {product.name}
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="tabular-price font-extrabold text-slate-900 text-sm">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="tabular-price text-xs text-slate-400 line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Campaign Toggles + Actions */}
            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => toggleBlackFriday(product)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                    product.isBlackFriday
                      ? 'bg-slate-950 text-white'
                      : 'bg-white border border-slate-200 text-slate-500'
                  }`}
                >
                  <Sparkles className="w-3 h-3" /> BF
                </button>
                <button
                  type="button"
                  onClick={() => toggleFlashDeal(product)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors ${
                    product.isFlashDeal
                      ? 'bg-red-500 text-white'
                      : 'bg-white border border-slate-200 text-slate-500'
                  }`}
                >
                  <Zap className="w-3 h-3" /> Flash
                </button>
                {product.stock <= 8 && (
                  <button
                    type="button"
                    onClick={() => {
                      updateProduct(product.id, { stock: product.stock + 10 });
                      toast.success(`Restocked +10 for ${product.name}`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 text-blue-600 text-[11px] font-bold"
                  >
                    <PackagePlus className="w-3 h-3" /> +10
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleEdit(product)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold shadow-xs"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${product.name}`}
                  onClick={() => handleDelete(product)}
                  className="w-8 h-8 rounded-xl bg-red-50 text-red-600 flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="py-10 text-center text-sm text-slate-500">
            No products match this filter.
          </div>
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
              <th className="text-left py-3 px-4 font-semibold rounded-tl-xl">Product</th>
              <th className="text-left py-3 px-4 font-semibold">Category</th>
              <th className="text-left py-3 px-4 font-semibold">Price</th>
              <th className="text-left py-3 px-4 font-semibold">Campaigns</th>
              <th className="text-left py-3 px-4 font-semibold">Stock</th>
              <th className="text-right py-3 px-4 font-semibold rounded-tr-xl">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr
                key={product.id}
                className="border-b border-slate-50 hover:bg-slate-50/70 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 p-1 shrink-0">
                      <SmartImage
                        src={product.image}
                        alt={product.name}
                        width={44}
                        height={44}
                        sizes="80px"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 line-clamp-1">
                        {product.name}
                      </div>
                      <div className="text-xs text-slate-400">{product.brand}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-slate-600 text-xs font-medium">
                  {product.category}
                </td>
                <td className="py-3 px-4">
                  <div className="tabular-price font-bold text-slate-900">
                    {formatPrice(product.price)}
                  </div>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <div className="tabular-price text-[11px] text-slate-400 line-through">
                      {formatPrice(product.originalPrice)}
                    </div>
                  )}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleBlackFriday(product)}
                      title="Toggle Black Friday"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        product.isBlackFriday
                          ? 'bg-slate-950 text-white'
                          : 'bg-slate-100 text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      BF
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFlashDeal(product)}
                      title="Toggle Flash Deal"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                        product.isFlashDeal
                          ? 'bg-red-500 text-white'
                          : 'bg-slate-100 text-slate-400 hover:text-slate-700'
                      }`}
                    >
                      <Zap className="w-3 h-3" />
                      Flash
                    </button>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        product.stock > 8
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {product.stock}
                    </span>
                    {product.stock <= 8 && (
                      <button
                        type="button"
                        onClick={() => {
                          updateProduct(product.id, { stock: product.stock + 10 });
                          toast.success(`Restocked +10 units for ${product.name}`);
                        }}
                        title="Quick restock +10"
                        className="p-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      >
                        <PackagePlus className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${product.name}`}
                      onClick={() => handleEdit(product)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${product.name}`}
                      onClick={() => handleDelete(product)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-500">
                  No products match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

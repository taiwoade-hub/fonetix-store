import type { Product } from '../types';
import { safeParseJson } from './security';

export const FREE_DELIVERY_THRESHOLD = 200_000;

export function formatPrice(price: number): string {
  return '₦' + Math.round(price).toLocaleString();
}

export function getCategoryUrl(category: string): string {
  return `/products?category=${encodeURIComponent(category)}`;
}

export function getBrandUrl(brand: string): string {
  return `/products?brand=${encodeURIComponent(brand)}`;
}

export function getSearchUrl(query: string, category?: string): string {
  const params = new URLSearchParams();
  if (query.trim()) params.set('search', query.trim());
  if (category && category !== 'All Categories') params.set('category', category);
  const qs = params.toString();
  return qs ? `/products?${qs}` : '/products';
}

export function getProductSpecsPreview(product: Product): string[] {
  const specs = product.specs || {};
  const candidates = [
    specs.connectivity,
    specs.power,
    specs.storage,
    specs.ram,
    specs.display,
    specs.processor,
    specs.camera,
    specs.battery,
  ].filter((v): v is string => Boolean(v && v !== 'N/A'));
  return candidates.slice(0, 2);
}

export function safeStorageGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return safeParseJson<T>(raw, fallback);
  } catch {
    return fallback;
  }
}

export function safeStorageSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

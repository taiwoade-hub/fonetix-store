import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type {
  Product,
  Order,
  Category,
  HeroSlide,
  PromoBanner,
  StorefrontSection,
  StoreUser,
  StoreSettings,
} from '../types';
import { products as initialProducts } from '../data/products';
import {
  orders as initialOrders,
  categories as initialCategories,
  heroSlides as initialHeroSlides,
  initialPromoBanners,
  initialSections,
  initialUsers,
  initialStoreSettings,
} from '../data/store';
import { safeStorageGet, safeStorageSet } from '../lib/format';
import { normalizeCatalogImagePath } from '../lib/imagePrefetch';

const CATALOG_VERSION = 'v4-native-webp';

function upgradeProductImages(p: Product): Product {
  return {
    ...p,
    image: normalizeCatalogImagePath(p.image),
    images: p.images ? p.images.map(normalizeCatalogImagePath) : undefined,
  };
}

function mergeById<T extends { id: string }>(saved: T[] | null, defaults: T[]): T[] {
  if (!Array.isArray(saved) || saved.length === 0) return defaults;
  const savedIds = new Set(saved.map((item) => item.id));
  const missingDefaults = defaults.filter((item) => !savedIds.has(item.id));
  return [...saved, ...missingDefaults];
}

interface DataContextType {
  products: Product[];
  orders: Order[];
  categories: Category[];
  users: StoreUser[];
  heroSlides: HeroSlide[];
  promoBanners: PromoBanner[];
  sections: StorefrontSection[];
  settings: StoreSettings;

  // Products
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  // Orders
  addOrder: (order: Omit<Order, 'id' | 'date'>) => Order;
  updateOrderStatus: (id: string, status: Order['status']) => void;

  // Users
  addUser: (user: Omit<StoreUser, 'id' | 'ordersCount' | 'totalSpent' | 'joinedAt'>) => void;
  updateUser: (id: string, updates: Partial<StoreUser>) => void;
  deleteUser: (id: string) => void;

  // Hero Slides
  addHeroSlide: (slide: Omit<HeroSlide, 'id'>) => void;
  updateHeroSlide: (id: string, updates: Partial<HeroSlide>) => void;
  deleteHeroSlide: (id: string) => void;
  moveHeroSlide: (id: string, direction: 'up' | 'down') => void;

  // Promo Banners
  addPromoBanner: (banner: Omit<PromoBanner, 'id'>) => void;
  updatePromoBanner: (id: string, updates: Partial<PromoBanner>) => void;
  deletePromoBanner: (id: string) => void;

  // Storefront Sections
  addSection: (section: Omit<StorefrontSection, 'id' | 'order'>) => void;
  updateSection: (id: string, updates: Partial<StorefrontSection>) => void;
  deleteSection: (id: string) => void;
  moveSection: (id: string, direction: 'up' | 'down') => void;

  // Settings & Reset
  updateSettings: (updates: Partial<StoreSettings>) => void;
  resetStorefrontDefaults: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const isNewCatalogVersion =
    safeStorageGet<string>('phx_catalog_version', '') !== CATALOG_VERSION;

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = safeStorageGet<Product[] | null>('phx_products', null);
    if (!Array.isArray(saved) || saved.length === 0) return initialProducts;
    if (isNewCatalogVersion) {
      // Merge newly seeded Solar, Smart TV, and Wi-Fi Router products & upgrade paths to native WebP
      const defaultMap = new Map(initialProducts.map((p) => [p.id, p]));
      const upgradedSaved = saved.map((p) => {
        const def = defaultMap.get(p.id);
        const withFlags =
          def && p.isBlackFriday === undefined && def.isBlackFriday
            ? { ...p, isBlackFriday: true }
            : p;
        return upgradeProductImages(withFlags);
      });
      return mergeById(upgradedSaved, initialProducts);
    }
    return saved.map(upgradeProductImages);
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = safeStorageGet<Order[] | null>('phx_orders', null);
    return Array.isArray(saved) && saved.length > 0 ? saved : initialOrders;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = safeStorageGet<Category[] | null>('phx_categories', null);
    if (isNewCatalogVersion) return initialCategories;
    return Array.isArray(saved) && saved.length > 0
      ? saved.map((c) => ({ ...c, image: normalizeCatalogImagePath(c.image) }))
      : initialCategories;
  });

  const [users, setUsers] = useState<StoreUser[]>(() => {
    const saved = safeStorageGet<StoreUser[] | null>('phx_users', null);
    return mergeById(saved, initialUsers);
  });

  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(() => {
    const saved = safeStorageGet<HeroSlide[] | null>('phx_hero_slides', null);
    if (!Array.isArray(saved) || saved.length === 0) return initialHeroSlides;
    const upgraded = saved.map((s) => ({ ...s, image: normalizeCatalogImagePath(s.image) }));
    if (isNewCatalogVersion) {
      const savedIds = new Set(upgraded.map((s) => s.id));
      const newSlides = initialHeroSlides.filter((s) => !savedIds.has(s.id));
      return [...newSlides, ...upgraded];
    }
    return upgraded;
  });

  const [promoBanners, setPromoBanners] = useState<PromoBanner[]>(() => {
    const saved = safeStorageGet<PromoBanner[] | null>('phx_promo_banners', null);
    if (!Array.isArray(saved) || saved.length === 0) return initialPromoBanners;
    const upgraded = saved.map((b) => ({
      ...b,
      image: b.image ? normalizeCatalogImagePath(b.image) : b.image,
    }));
    if (isNewCatalogVersion) {
      const savedIds = new Set(upgraded.map((b) => b.id));
      const newBanners = initialPromoBanners.filter((b) => !savedIds.has(b.id));
      return [...newBanners, ...upgraded];
    }
    return upgraded;
  });

  const [sections, setSections] = useState<StorefrontSection[]>(() => {
    const saved = safeStorageGet<StorefrontSection[] | null>('phx_sections', null);
    return Array.isArray(saved) && saved.length > 0 ? saved : initialSections;
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    const saved = safeStorageGet<StoreSettings | null>('phx_settings', null);
    return saved ? { ...initialStoreSettings, ...saved } : initialStoreSettings;
  });

  useEffect(() => {
    safeStorageSet('phx_catalog_version', CATALOG_VERSION);
  }, []);

  useEffect(() => safeStorageSet('phx_products', products), [products]);
  useEffect(() => safeStorageSet('phx_orders', orders), [orders]);
  useEffect(() => safeStorageSet('phx_categories', categories), [categories]);
  useEffect(() => safeStorageSet('phx_users', users), [users]);
  useEffect(() => safeStorageSet('phx_hero_slides', heroSlides), [heroSlides]);
  useEffect(() => safeStorageSet('phx_promo_banners', promoBanners), [promoBanners]);
  useEffect(() => safeStorageSet('phx_sections', sections), [sections]);
  useEffect(() => safeStorageSet('phx_settings', settings), [settings]);

  // Products CRUD
  const addProduct = useCallback((newProduct: Omit<Product, 'id'>) => {
    const product: Product = { ...newProduct, id: Date.now().toString() };
    setProducts((prev) => [product, ...prev]);
  }, []);

  const updateProduct = useCallback((id: string, updatedProduct: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updatedProduct } : p))
    );
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Orders CRUD (also syncs customer stats into Users directory!)
  const addOrder = useCallback((newOrder: Omit<Order, 'id' | 'date'>): Order => {
    const orderNumber = Math.floor(68300 + Math.random() * 9000);
    const created: Order = {
      ...newOrder,
      id: `#PHX-${orderNumber}`,
      date: new Date().toISOString().slice(0, 10),
    };
    setOrders((prev) => [created, ...prev]);

    // Sync buyer into Users directory
    setUsers((prevUsers) => {
      const normalizedEmail = newOrder.email.trim().toLowerCase();
      const existing = prevUsers.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (existing) {
        return prevUsers.map((u) =>
          u.id === existing.id
            ? {
                ...u,
                ordersCount: u.ordersCount + 1,
                totalSpent: u.totalSpent + newOrder.amount,
              }
            : u
        );
      }
      const newUser: StoreUser = {
        id: `usr-${Date.now()}`,
        name: newOrder.customer,
        email: newOrder.email,
        role: 'customer',
        status: 'Active',
        ordersCount: 1,
        totalSpent: newOrder.amount,
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      return [newUser, ...prevUsers];
    });

    return created;
  }, []);

  const updateOrderStatus = useCallback((id: string, status: Order['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  }, []);

  // Users CRUD
  const addUser = useCallback(
    (userData: Omit<StoreUser, 'id' | 'ordersCount' | 'totalSpent' | 'joinedAt'>) => {
      const created: StoreUser = {
        ...userData,
        id: `usr-${Date.now()}`,
        ordersCount: 0,
        totalSpent: 0,
        joinedAt: new Date().toISOString().slice(0, 10),
      };
      setUsers((prev) => [created, ...prev]);
    },
    []
  );

  const updateUser = useCallback((id: string, updates: Partial<StoreUser>) => {
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updates } : u)));
  }, []);

  const deleteUser = useCallback((id: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }, []);

  // Hero Slides CRUD
  const addHeroSlide = useCallback((slide: Omit<HeroSlide, 'id'>) => {
    const created: HeroSlide = {
      ...slide,
      id: `hero-${Date.now()}`,
      active: slide.active ?? true,
    };
    setHeroSlides((prev) => [created, ...prev]);
  }, []);

  const updateHeroSlide = useCallback((id: string, updates: Partial<HeroSlide>) => {
    setHeroSlides((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const deleteHeroSlide = useCallback((id: string) => {
    setHeroSlides((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const moveHeroSlide = useCallback((id: string, direction: 'up' | 'down') => {
    setHeroSlides((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  }, []);

  // Promo Banners CRUD
  const addPromoBanner = useCallback((banner: Omit<PromoBanner, 'id'>) => {
    const created: PromoBanner = { ...banner, id: `promo-${Date.now()}` };
    setPromoBanners((prev) => [created, ...prev]);
  }, []);

  const updatePromoBanner = useCallback((id: string, updates: Partial<PromoBanner>) => {
    setPromoBanners((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
  }, []);

  const deletePromoBanner = useCallback((id: string) => {
    setPromoBanners((prev) => prev.filter((b) => b.id !== id));
  }, []);

  // Storefront Sections CRUD
  const addSection = useCallback((section: Omit<StorefrontSection, 'id' | 'order'>) => {
    setSections((prev) => {
      const nextOrder = prev.length > 0 ? Math.max(...prev.map((s) => s.order)) + 1 : 0;
      const created: StorefrontSection = {
        ...section,
        id: `sec-${Date.now()}`,
        order: nextOrder,
      };
      return [...prev, created];
    });
  }, []);

  const updateSection = useCallback((id: string, updates: Partial<StorefrontSection>) => {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  const deleteSection = useCallback((id: string) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const moveSection = useCallback((id: string, direction: 'up' | 'down') => {
    setSections((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= sorted.length) return prev;
      [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
      return sorted.map((s, index) => ({ ...s, order: index }));
    });
  }, []);

  // Settings
  const updateSettings = useCallback((updates: Partial<StoreSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  const resetStorefrontDefaults = useCallback(() => {
    setHeroSlides(initialHeroSlides);
    setPromoBanners(initialPromoBanners);
    setSections(initialSections);
    setCategories(initialCategories);
    setSettings(initialStoreSettings);
  }, []);

  return (
    <DataContext.Provider
      value={{
        products,
        orders,
        categories,
        users,
        heroSlides,
        promoBanners,
        sections,
        settings,
        addProduct,
        updateProduct,
        deleteProduct,
        addOrder,
        updateOrderStatus,
        addUser,
        updateUser,
        deleteUser,
        addHeroSlide,
        updateHeroSlide,
        deleteHeroSlide,
        moveHeroSlide,
        addPromoBanner,
        updatePromoBanner,
        deletePromoBanner,
        addSection,
        updateSection,
        deleteSection,
        moveSection,
        updateSettings,
        resetStorefrontDefaults,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}

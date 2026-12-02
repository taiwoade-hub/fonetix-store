export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  rating: number;
  reviews: number;
  badge?: string;
  discount?: number;
  specs: {
    ram?: string;
    storage?: string;
    battery?: string;
    display?: string;
    camera?: string;
    processor?: string;
    connectivity?: string;
    power?: string;
  };
  stock: number;
  description: string;
  isNew?: boolean;
  isFlashDeal?: boolean;
  isBlackFriday?: boolean;
  flashDealEnds?: string;
  sold?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  customer: string;
  email: string;
  amount: number;
  payment: string;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  date: string;
  items: CartItem[];
}

export interface StoreUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  role: 'customer' | 'admin';
  status: 'Active' | 'Suspended';
  ordersCount: number;
  totalSpent: number;
  joinedAt: string;
}

export interface Category {
  id: string;
  name: string;
  image: string;
  discount?: string;
  priceFrom?: string;
}

export interface HeroSlide {
  id: string;
  productId?: string;
  category?: string;
  ctaLink?: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  cta: string;
  active?: boolean;
  accent?: 'blue' | 'black-friday' | 'christmas' | 'red' | 'emerald';
  specs?: { label: string; value: string }[];
  pricing?: { storage: string; price: string }[];
}

export interface PromoBanner {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  image?: string;
  featuredProductIds?: string[];
  theme: 'dark-blue' | 'black-friday' | 'christmas' | 'blue-gradient' | 'emerald-solar';
  placement: 'after-categories' | 'before-deals' | 'bottom';
  active: boolean;
  discountTag?: string;
}

export type BuiltinSectionType =
  | 'hero'
  | 'trust'
  | 'brands'
  | 'categories'
  | 'best-selling'
  | 'flash-deals'
  | 'promo-banners'
  | 'custom-collection';

export type SectionFilterMode =
  | 'category'
  | 'black-friday'
  | 'flash-deal'
  | 'new'
  | 'brand'
  | 'manual';

export interface StorefrontSection {
  id: string;
  type: BuiltinSectionType;
  title: string;
  eyebrow?: string;
  subtitle?: string;
  visible: boolean;
  order: number;
  filterMode?: SectionFilterMode;
  filterValue?: string;
  productIds?: string[];
  maxItems?: number;
  ctaText?: string;
  ctaLink?: string;
  theme?: 'light' | 'dark' | 'black-friday' | 'blue-tint';
}

export interface StoreSettings {
  freeDeliveryThreshold: number;
  supportPhone: string;
  supportEmail: string;
  announcements: string[];
  blackFridayMode: boolean;
}

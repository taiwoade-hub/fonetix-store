# Phonetix Store (`fonetix-store`)

> **Smart Tech. Smarter Prices.** — A fast, modern consumer electronics e-commerce storefront and live Admin Suite built with React 19, TypeScript, Vite, Tailwind CSS, and Framer Motion.

[![Live Storefront](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563EB?style=for-the-badge)](https://taiwoade-hub.github.io/fonetix-store/)
![React 19](https://img.shields.io/badge/React-19-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-0F172A?style=for-the-badge&logo=typescript&logoColor=3178C6)
![Vite](https://img.shields.io/badge/Vite-7-0F172A?style=for-the-badge&logo=vite&logoColor=646CFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)

---

## Highlights

### Modern Storefront
- **7 Electronics Departments (26+ Products)**: Smartphones, Laptops, 4K OLED & Google Smart TVs, Solar & Hybrid Inverters, 5G & Wi-Fi 6 Routers, Accessories, and Smart Gadgets.
- **Ultra-Modern Item Cards**: Tech spec micro-chips, persisted wishlist toggle, Quick View modal, Black Friday & Flash Deal badges, and a tactile **`+` quick-add button** that smoothly morphs into an inline **`- [qty] +`** stepper.
- **Smart Shopping Flow**: Glassmorphic sticky header with instant live search dropdown, interactive category menu, split editorial hero showcase with live storage option pricing, slide-over Cart Drawer with `₦200,000` Free Nationwide Delivery progress bar, Wishlist Drawer, and validated Checkout with instant order confirmation.
- **Mobile-First Navigation**: Frosted-glass bottom navigation bar with spring `layoutId` active indicator and responsive catalog filter drawer.

### Performance-First Architecture
- **Lightweight WebP Pipeline**: All product, category, and hero images are served via `<SmartImage>` as optimized WebP (`3 KB–27 KB`) with automatic JPEG fallbacks, lazy loading, async decoding, shimmer skeletons, and hero LCP preload.
- **Code Splitting & Vendor Chunking**: Route-level `React.lazy` splitting with Vite manual chunks keeps the storefront bundle lean by isolating admin analytics (`recharts`) strictly to `/admin`.
- **Smooth GPU Animations**: Pure CSS marquee animations (`AnnouncementBar`, `BrandCarousel`) and restrained Framer Motion transitions respecting `prefers-reduced-motion`.

### Full Admin Suite (`/admin`)
- **Live Stat Dashboard**: Revenue, order volume, registered users, Black Friday catalog metrics, Weekly/Monthly revenue chart toggle, Sales by Department breakdown, Top Selling products, and Low Stock alerts with 1-click `+10` restock.
- **Products & Campaigns**: Full CRUD product editor (pricing, discount auto-calc, specs, stock, image presets) plus 1-click inline **Black Friday** and **Flash Deal** toggles.
- **Banners & Hero Studio**: Create, edit, reorder, or toggle Hero Carousel slides and Promotional Banners live.
- **Storefront Section Builder**: Reorder homepage sections, toggle visibility, edit titles, or create new custom product showcase sections (by category, brand, Black Friday, Flash Deals, New Arrivals, or hand-picked items).
- **Orders, Users & Settings**: Filter and update order statuses live, manage all admin/customer accounts (roles, status, lifetime spend), and customize the live top announcement ticker and store settings.

---

## Demo Credentials

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@phonetix.ng` | `admin123` | Full Storefront + `/admin` Suite |
| **Customer** | `user@phonetix.ng` | `user123` | Storefront + Saved Session |

*(The `/login` page also provides 1-click **Fill Admin** and **Fill Customer** shortcuts.)*

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20`
- **npm** `>= 9`

### Local Development
```bash
git clone https://github.com/taiwoade-hub/fonetix-store.git
cd fonetix-store
npm install
npm run dev
```

The dev server starts on `http://localhost:5063`.

### Available Scripts
| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local Vite development server on port `5063` |
| `npm run build` | Type-check (`tsc -b`) and build optimized production bundle in `dist/` |
| `npm run preview` | Preview the production build locally on port `5063` |
| `npm run lint` | Run ESLint across the codebase |
| `npm run deploy` | Build and publish `dist/` to GitHub Pages (`gh-pages` branch) |

---

## Project Structure

```text
├── public/
│   └── images/               # Optimized WebP + JPEG fallback assets
├── src/
│   ├── components/
│   │   ├── admin/            # ProductList, ProductFormModal, BannerManager,
│   │   │                     # SectionBuilder, UsersManager, StoreSettingsPanel
│   │   ├── CartDrawer.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductQuickViewModal.tsx
│   │   ├── SmartImage.tsx
│   │   ├── StoreLayout.tsx
│   │   └── WishlistDrawer.tsx
│   ├── context/              # AuthContext, CartContext, DataContext, WishlistContext
│   ├── data/                 # Seeded catalog (26+ items), banners, sections, users
│   ├── hooks/                # Live rolling countdown & responsive hooks
│   ├── lib/                  # Formatting, URL helpers, safe storage
│   ├── pages/                # Home, Products, ProductDetail, Cart, Checkout, Login, AdminDashboard
│   ├── sections/             # AnnouncementBar, Header, HeroSlider, PromoBannersSection,
│   │                         # ShopByCategory, BestSelling, FlashDeals, CustomCollectionSection, Footer
│   └── types/                # TypeScript domain models
├── index.html
├── tailwind.config.js
└── vite.config.ts
```

---

## License

MIT

# Phonetix Store (`fonetix-store`)

> **Smart Tech. Smarter Prices.** — A fast, modern, security-hardened consumer electronics e-commerce storefront and mobile-first Admin Suite built with React 19, TypeScript, Vite, Tailwind CSS, and Framer Motion.

[![Live Storefront](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563EB?style=for-the-badge)](https://taiwoade-hub.github.io/fonetix-store/)
![React 19](https://img.shields.io/badge/React-19-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-0F172A?style=for-the-badge&logo=typescript&logoColor=3178C6)
![Vite](https://img.shields.io/badge/Vite-7-0F172A?style=for-the-badge&logo=vite&logoColor=646CFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)

---

## Highlights

### Modern Storefront
- **7 Electronics Departments (26+ Products)**: Smartphones, Laptops, 4K OLED & Google Smart TVs, Solar & Hybrid Inverters, 5G & Wi-Fi 6 Routers, Accessories, and Smart Gadgets.
- **Ultra-Modern Item Cards**: Tech spec micro-chips, persisted wishlist toggle, Quick View modal, Black Friday & Holiday badges, and a tactile **`+` quick-add button** that morphs smoothly into an inline **`- [qty] +`** stepper.
- **Auto-Sliding Seasonal Campaigns**: Directional Hero Slider with live progress bar and Promo Banners with auto-sliding featured products and inline quick-add.
- **Smart Shopping Flow**: Glassmorphic sticky header with instant live search dropdown, interactive category menu, Cart Drawer with `₦200,000` Free Nationwide Delivery progress bar, Wishlist Drawer, and validated Checkout.

### Performance-First Architecture
- **Lightweight WebP Pipeline**: Optimized WebP images (`3 KB–31 KB`) with JPEG fallbacks, lazy loading, async decoding, shimmer skeletons, and hero LCP preload.
- **Code Splitting & Vendor Chunking**: Route-level `React.lazy` splitting keeps the Admin dashboard and `recharts` bundle completely unloaded on public storefront pages.
- **GPU Animations**: Pure CSS marquee/snowfall animations and Framer Motion transitions respecting `prefers-reduced-motion`.

### Security Architecture
- **`/admin` Disabled (404)**: Common admin URLs (`/admin`, `/wp-admin`, `/dashboard`) return a generic 404 and never expose the console.
- **Isolated Secret Console & 2-Step Gate**: Admin console lives at a non-public, env-configurable path (`VITE_ADMIN_PORTAL_PATH`), gated behind Email + Password + 6-Digit 2FA Passcode before the admin bundle is even loaded.
- **Zero Plaintext Passwords & Zero `localStorage` Role Escalation**: Uses Web Crypto PBKDF2-HMAC-SHA256 (`150,000` iterations) with constant-time comparison, volatile in-memory HMAC-SHA256 signed sessions, 15-minute idle auto-lock, 30-minute max expiry, and 5-attempt brute-force lockout.
- **Production Supabase Auth + RLS Ready**: Automatically switches to server-verified Supabase JWT (`app_metadata.role === 'admin'`) when `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` are configured; includes [supabase/schema_security.sql](supabase/schema_security.sql).
- **XSS, SVG, URL & Prototype-Pollution Defense**: Strict input/URL/image sanitizers (`javascript:` & `image/svg+xml` blocked), prototype-pollution-safe JSON parsing, zero `dangerouslySetInnerHTML`, production CSP injection (`vite.config.ts`), `public/_headers`, and `vercel.json`.

### Mobile-First Admin Suite
- **Drag-and-Drop Image Upload**: Client-side `<canvas>` WebP compression + visual Studio Gallery thumbnail picker (no raw file path inputs).
- **Mobile Native UX**: Frosted mobile admin bottom bar, bottom-sheet modals, mobile Product/Order/User management cards, Hero & Promo Banner Studio, Homepage Section Builder, and live Security Audit Monitor.

---

## Getting Started

```bash
git clone https://github.com/taiwoade-hub/fonetix-store.git
cd fonetix-store
cp .env.example .env
npm install
npm run dev
```

The dev server starts on `http://localhost:5063`.

### Production Security Setup (Recommended)
1. Create a Supabase project and execute `supabase/schema_security.sql` in the SQL Editor.
2. Assign `app_metadata.role = 'admin'` to your operator account via SQL (`service_role`).
3. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and a private `VITE_ADMIN_PORTAL_PATH` in your deployment environment variables (never commit `.env`).

### Available Scripts
| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on port `5063` |
| `npm run build` | Type-check (`tsc -b`) and build hardened production bundle with CSP in `dist/` |
| `npm run preview` | Preview the production build locally on port `5063` |
| `npm run lint` | Run ESLint across the codebase |
| `npm run deploy` | Build and publish `dist/` to GitHub Pages (`gh-pages` branch) |

---

## License

MIT

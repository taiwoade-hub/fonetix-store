import { lazy, Suspense } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { WishlistProvider } from './context/WishlistContext';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { ADMIN_PORTAL_PATH } from './lib/security';
import { Home } from './pages/Home';

const Products = lazy(() =>
  import('./pages/Products').then((m) => ({ default: m.Products }))
);
const ProductDetail = lazy(() =>
  import('./pages/ProductDetail').then((m) => ({ default: m.ProductDetail }))
);
const Cart = lazy(() =>
  import('./pages/Cart').then((m) => ({ default: m.Cart }))
);
const Checkout = lazy(() =>
  import('./pages/Checkout').then((m) => ({ default: m.Checkout }))
);
const Login = lazy(() =>
  import('./pages/Login').then((m) => ({ default: m.Login }))
);
const AdminPortal = lazy(() =>
  import('./pages/AdminPortal').then((m) => ({ default: m.AdminPortal }))
);

function PageFallback() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
      <div className="w-9 h-9 rounded-full border-[3px] border-blue-600/20 border-t-blue-600 animate-spin" />
      <p className="text-xs font-medium text-slate-400">Loading Phonetix...</p>
    </div>
  );
}

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="text-center max-w-md bg-white p-8 rounded-3xl border border-slate-200/80 shadow-soft">
        <p className="text-sm font-bold text-blue-600 uppercase tracking-wider mb-2">404</p>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Page not found</h1>
        <p className="text-sm text-slate-500 mb-6">
          The page you're looking for doesn't exist or has moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <DataProvider>
        <AuthProvider>
          <WishlistProvider>
            <CartProvider>
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/login" element={<Login />} />
                  {/* /admin intentionally returns 404; restricted console lives at non-public portal path */}
                  <Route path={ADMIN_PORTAL_PATH} element={<AdminPortal />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>

              {/* Global Overlays */}
              <CartDrawer />
              <WishlistDrawer />
              <ProductQuickViewModal />
              <Toaster position="top-right" richColors closeButton />
            </CartProvider>
          </WishlistProvider>
        </AuthProvider>
      </DataProvider>
    </MotionConfig>
  );
}

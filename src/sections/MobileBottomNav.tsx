import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Grid3X3, Flame, User, ShoppingCart, LayoutDashboard } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ADMIN_PORTAL_PATH } from '../lib/security';

export function MobileBottomNav() {
  const location = useLocation();
  const { totalItems, setIsCartOpen } = useCart();
  const { user, isAdmin } = useAuth();

  const searchParams = new URLSearchParams(location.search);
  const isDealPage = location.pathname === '/products' && searchParams.get('deal') === 'true';

  const navItems = [
    {
      icon: Home,
      label: 'Home',
      path: '/',
      active: location.pathname === '/',
    },
    {
      icon: Grid3X3,
      label: 'Shop',
      path: '/products',
      active: location.pathname === '/products' && !isDealPage,
    },
    {
      icon: Flame,
      label: 'Deals',
      path: '/products?deal=true',
      active: isDealPage,
    },
    {
      icon: isAdmin ? LayoutDashboard : User,
      label: isAdmin ? 'Console' : user ? 'Account' : 'Sign In',
      path: isAdmin ? ADMIN_PORTAL_PATH : '/login',
      active: location.pathname === '/login' || location.pathname === ADMIN_PORTAL_PATH,
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t border-slate-200/80 z-40 safe-area-pb shadow-lg"
    >
      <div className="grid grid-cols-5 h-16">
        {navItems.map((item) => (
          <Link
            key={item.label}
            to={item.path}
            className={`relative flex flex-col items-center justify-center gap-0.5 transition-colors ${
              item.active ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {item.active && (
              <motion.span
                layoutId="mobile-nav-indicator"
                transition={{ type: 'spring', bounce: 0.25, duration: 0.35 }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-blue-600"
              />
            )}
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-semibold">{item.label}</span>
          </Link>
        ))}

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          aria-label="Open cart"
          className="relative flex flex-col items-center justify-center gap-0.5 text-slate-400 hover:text-blue-600 transition-colors"
        >
          <div className="relative">
            <ShoppingCart className="w-5 h-5" />
            {totalItems > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-blue-600 text-white text-[9px] rounded-full flex items-center justify-center font-bold tabular-price">
                {totalItems}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold">Cart</span>
        </button>
      </div>
    </nav>
  );
}

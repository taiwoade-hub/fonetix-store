import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Heart,
  ShoppingCart,
  Menu,
  X,
  Phone,
  Mail,
  User,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Flame,
  ArrowRight,
  Smartphone,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice, getCategoryUrl, getSearchUrl } from '../lib/format';
import { ADMIN_PORTAL_PATH } from '../lib/security';
import { SmartImage } from '../components/SmartImage';
import { toast } from 'sonner';

export function Header() {
  const { totalItems, setIsCartOpen } = useCart();
  const { wishlistIds, setIsWishlistOpen } = useWishlist();
  const { user, isAdmin, logout } = useAuth();
  const { products, categories, settings } = useData();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const catDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setCategoriesOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const matchesCat =
          selectedCategory === 'All Categories' || p.category === selectedCategory;
        const matchesQuery =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        return matchesCat && matchesQuery;
      })
      .slice(0, 5);
  }, [products, searchQuery, selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() || selectedCategory !== 'All Categories') {
      navigate(getSearchUrl(searchQuery, selectedCategory));
      setSearchFocused(false);
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 border-b ${
        isScrolled
          ? 'bg-white/85 backdrop-blur-xl border-slate-200/80 shadow-soft'
          : 'bg-white border-slate-100'
      }`}
    >
      {/* Compact Utility Bar (Desktop) */}
      <div className="hidden md:block border-b border-slate-100/90 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-8 text-xs text-slate-500">
          <div className="flex items-center gap-5">
            <a href={`tel:${settings.supportPhone}`} className="flex items-center gap-1.5 hover:text-blue-600 transition-colors">
              <Phone className="w-3 h-3 text-blue-600" /> {settings.supportPhone}
            </a>
            <a href={`mailto:${settings.supportEmail}`} className="flex items-center gap-1.5 hover:text-blue-600 transition-colors">
              <Mail className="w-3 h-3 text-blue-600" /> {settings.supportEmail}
            </a>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-slate-700 font-medium">Hi, {user.name}</span>
                {isAdmin && (
                  <Link
                    to={ADMIN_PORTAL_PATH}
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" /> Console
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-red-500 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" /> Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-blue-600 transition-colors"
              >
                <User className="w-3.5 h-3.5" /> Sign In / Account
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex items-center justify-between gap-3 md:gap-6">
          {/* Left: Mobile Menu + Brand Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              aria-label="Toggle menu"
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 transition-colors"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm shadow-blue-600/20 group-hover:bg-blue-700 transition-colors">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              <div className="leading-none">
                <span className="font-display text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight block">
                  PHONETIX
                </span>
                <span className="text-[10px] font-medium text-slate-400 tracking-wider uppercase hidden sm:block">
                  Smart Tech Store
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Smart Search (Desktop / Tablet) */}
          <div ref={searchContainerRef} className="hidden md:block flex-1 max-w-2xl relative">
            <form onSubmit={handleSearch} className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                type="text"
                placeholder="Search smartphones, laptops, AirPods, Samsung..."
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                aria-label="Search products"
                className="w-full bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-slate-200/80 focus:border-blue-500 rounded-2xl pl-11 pr-44 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
              />
              <div className="absolute right-1.5 flex items-center gap-1.5">
                <select
                  aria-label="Filter search by category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-transparent text-xs font-medium text-slate-600 border-l border-slate-200 pl-2.5 pr-1 py-1 outline-none cursor-pointer max-w-[116px] truncate"
                >
                  <option value="All Categories">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="bg-blue-600 text-white px-3.5 py-2 rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center shadow-xs"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* Instant Search Suggestions Dropdown */}
            <AnimatePresence>
              {searchFocused && searchQuery.trim().length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-slate-200/90 shadow-xl overflow-hidden z-50"
                >
                  {searchSuggestions.length > 0 ? (
                    <>
                      <div className="px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/80 border-b border-slate-100">
                        Matching Products
                      </div>
                      <div className="divide-y divide-slate-100">
                        {searchSuggestions.map((item) => (
                          <Link
                            key={item.id}
                            to={`/product/${item.id}`}
                            onClick={() => {
                              setSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50 transition-colors"
                          >
                            <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-100 p-1 shrink-0">
                              <SmartImage
                                src={item.image}
                                alt={item.name}
                                width={48}
                                height={48}
                                sizes="80px"
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-slate-900 truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                {item.brand} · {item.category}
                              </p>
                            </div>
                            <span className="tabular-price text-sm font-bold text-blue-600 shrink-0">
                              {formatPrice(item.price)}
                            </span>
                          </Link>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={handleSearch}
                        className="w-full py-2.5 px-4 bg-slate-50 hover:bg-blue-50 text-xs font-semibold text-blue-600 flex items-center justify-center gap-1.5 border-t border-slate-100 transition-colors"
                      >
                        See all results for "{searchQuery}" <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="p-5 text-center text-sm text-slate-500">
                      No matching products found for "<span className="font-semibold text-slate-700">{searchQuery}</span>"
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Wishlist, Account (mobile), Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Open saved wishlist"
              className="relative w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-600 hover:text-slate-900 transition-colors"
            >
              <Heart className={`w-5 h-5 ${wishlistIds.length > 0 ? 'text-red-500' : ''}`} />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping cart"
              className="relative h-10 px-3 rounded-xl bg-slate-900 hover:bg-blue-600 text-white flex items-center gap-2 transition-colors shadow-xs"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="text-xs font-semibold hidden sm:inline">Cart</span>
              <motion.span
                key={totalItems}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                className="min-w-[20px] h-5 px-1.5 rounded-full bg-white text-slate-900 text-[11px] font-bold flex items-center justify-center tabular-price"
              >
                {totalItems}
              </motion.span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Search Bar */}
        <form onSubmit={handleSearch} className="md:hidden mt-2.5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search phones, laptops, deals..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search products"
            className="w-full bg-slate-100/90 border border-slate-200/80 rounded-xl pl-10 pr-10 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {/* Desktop Category Navigation */}
        <nav aria-label="Store categories" className="hidden lg:flex items-center gap-6 mt-3 pt-2.5 border-t border-slate-100 text-sm">
          <div ref={catDropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setCategoriesOpen((prev) => !prev)}
              aria-expanded={categoriesOpen}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-xs"
            >
              <Menu className="w-4 h-4" />
              All Categories
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${
                  categoriesOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {categoriesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl border border-slate-200/90 shadow-xl p-2 z-50"
                >
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={getCategoryUrl(cat.name)}
                      onClick={() => setCategoriesOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-50 group transition-colors"
                    >
                      <span className="font-medium text-slate-700 group-hover:text-blue-600 transition-colors">
                        {cat.name}
                      </span>
                      <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                        {categoryCounts[cat.name] || 0}
                      </span>
                    </Link>
                  ))}
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <Link
                      to="/products"
                      onClick={() => setCategoriesOpen(false)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl text-blue-600 font-semibold hover:bg-blue-50 transition-colors"
                    >
                      <span>Browse Full Catalog</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat.id}
                to={getCategoryUrl(cat.name)}
                className="text-slate-600 hover:text-blue-600 font-medium transition-colors whitespace-nowrap"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2 shrink-0">
            {settings.blackFridayMode && (
              <Link
                to="/products?blackfriday=true"
                className="inline-flex items-center gap-1.5 bg-slate-950 text-white hover:bg-slate-800 font-semibold px-3 py-1.5 rounded-xl transition-colors text-xs"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                Black Friday
              </Link>
            )}
            <Link
              to="/products?deal=true"
              className="inline-flex items-center gap-1.5 text-red-600 hover:text-red-700 font-semibold bg-red-50 hover:bg-red-100/80 px-3 py-1.5 rounded-xl transition-colors text-xs"
            >
              <Flame className="w-3.5 h-3.5" />
              Flash Deals
            </Link>
          </div>
        </nav>
      </div>

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden border-t border-slate-100 bg-white overflow-hidden"
          >
            <div className="p-4 space-y-1">
              <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Categories
              </p>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={getCategoryUrl(cat.name)}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                >
                  <span>{cat.name}</span>
                  <span className="text-xs text-slate-400">{categoryCounts[cat.name] || 0}</span>
                </Link>
              ))}
              <Link
                to="/products?deal=true"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 bg-red-50/70"
              >
                <Flame className="w-4 h-4" /> Flash Deals
              </Link>

              <div className="border-t border-slate-100 mt-3 pt-3 flex items-center justify-between px-3">
                {user ? (
                  <>
                    <span className="text-sm font-semibold text-slate-800">{user.name}</span>
                    <div className="flex items-center gap-3">
                      {isAdmin && (
                        <Link
                          to={ADMIN_PORTAL_PATH}
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-xs font-semibold text-blue-600"
                        >
                          Console
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          handleLogout();
                        }}
                        className="text-xs font-semibold text-red-500"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold text-center"
                  >
                    Sign In to Account
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

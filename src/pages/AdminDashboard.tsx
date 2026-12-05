import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  BarChart3,
  LogOut,
  Search,
  TrendingUp,
  ArrowLeft,
  Menu,
  X,
  Smartphone,
  Users,
  Image as ImageIcon,
  Layers,
  Settings,
  AlertTriangle,
  PackagePlus,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { toast } from 'sonner';
import { ProductList } from '../components/admin/ProductList';
import { BannerManager } from '../components/admin/BannerManager';
import { SectionBuilder } from '../components/admin/SectionBuilder';
import { UsersManager } from '../components/admin/UsersManager';
import { StoreSettingsPanel } from '../components/admin/StoreSettingsPanel';
import { SmartImage } from '../components/SmartImage';
import { formatPrice } from '../lib/format';
import type { Order } from '../types';

const weeklySales = [
  { name: 'Mon', thisPeriod: 2800000, lastPeriod: 1900000 },
  { name: 'Tue', thisPeriod: 5200000, lastPeriod: 3800000 },
  { name: 'Wed', thisPeriod: 4400000, lastPeriod: 3100000 },
  { name: 'Thu', thisPeriod: 6100000, lastPeriod: 4500000 },
  { name: 'Fri', thisPeriod: 7850000, lastPeriod: 5200000 },
  { name: 'Sat', thisPeriod: 6400000, lastPeriod: 4900000 },
  { name: 'Sun', thisPeriod: 8600000, lastPeriod: 5900000 },
];

const monthlySales = [
  { name: 'W1', thisPeriod: 18500000, lastPeriod: 14200000 },
  { name: 'W2', thisPeriod: 24100000, lastPeriod: 19800000 },
  { name: 'W3', thisPeriod: 29400000, lastPeriod: 22100000 },
  { name: 'W4', thisPeriod: 41350000, lastPeriod: 28900000 },
];

const CATEGORY_COLORS = ['#2563EB', '#10B981', '#6366F1', '#F59E0B', '#EC4899', '#0EA5E9', '#8B5CF6'];

type AdminTab =
  | 'Overview'
  | 'Products'
  | 'Banners'
  | 'Sections'
  | 'Orders'
  | 'Users'
  | 'Settings';

const statusColors: Record<Order['status'], string> = {
  Delivered: 'bg-green-100 text-green-700',
  Processing: 'bg-blue-100 text-blue-700',
  Shipped: 'bg-amber-100 text-amber-700',
  Pending: 'bg-red-100 text-red-700',
  Cancelled: 'bg-slate-100 text-slate-600',
};

const ORDER_STATUSES: Order['status'][] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function AdminDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    products,
    orders,
    users,
    heroSlides,
    promoBanners,
    sections,
    updateProduct,
    updateOrderStatus,
  } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('Overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [chartRange, setChartRange] = useState<'weekly' | 'monthly'>('weekly');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | Order['status']>('All');

  const topProducts = useMemo(
    () => [...products].sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0)).slice(0, 5),
    [products]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 8).sort((a, b) => a.stock - b.stock),
    [products]
  );

  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + (p.sold ?? 10);
    }
    const total = Object.values(counts).reduce((s, v) => s + v, 0) || 1;
    return Object.entries(counts)
      .map(([name, val], idx) => ({
        name,
        value: Math.round((val / total) * 100),
        color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [products]);

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            o.customer.toLowerCase().includes(q) ||
            o.id.toLowerCase().includes(q) ||
            o.payment.toLowerCase().includes(q)
          );
        }
        return true;
      }),
    [orders, orderStatusFilter, searchQuery]
  );

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.amount, 0),
    [orders]
  );

  const blackFridayCount = useMemo(
    () => products.filter((p) => p.isBlackFriday).length,
    [products]
  );

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center bg-white rounded-3xl border border-slate-200/80 shadow-soft p-8 max-w-md w-full">
          <h1 className="text-xl font-bold text-slate-900">Admin Access Required</h1>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            Sign in with an administrator account to access the Phonetix Admin Center.
          </p>
          <div className="flex justify-center gap-3">
            <Link
              to="/login"
              className="bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              Go to Login
            </Link>
            <Link
              to="/"
              className="border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  const sidebarItems: { icon: typeof LayoutDashboard; label: AdminTab; badge?: number }[] = [
    { icon: LayoutDashboard, label: 'Overview' },
    { icon: Package, label: 'Products', badge: products.length },
    { icon: ImageIcon, label: 'Banners', badge: heroSlides.length + promoBanners.length },
    { icon: Layers, label: 'Sections', badge: sections.length },
    { icon: ShoppingCart, label: 'Orders', badge: orders.length },
    { icon: Users, label: 'Users', badge: users.length },
    { icon: Settings, label: 'Settings' },
  ];

  const mobilePrimaryTabs: { icon: typeof LayoutDashboard; label: AdminTab }[] = [
    { icon: LayoutDashboard, label: 'Overview' },
    { icon: Package, label: 'Products' },
    { icon: ImageIcon, label: 'Banners' },
    { icon: ShoppingCart, label: 'Orders' },
  ];

  const isSecondaryTab =
    activeTab === 'Sections' || activeTab === 'Users' || activeTab === 'Settings';

  const stats = [
    {
      label: 'Revenue',
      value: formatPrice(totalRevenue),
      sub: '+24.8% wk',
      icon: BarChart3,
      tone: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Orders',
      value: String(orders.length),
      sub: `${orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length} active`,
      icon: ShoppingCart,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Users',
      value: String(users.length),
      sub: `${users.filter((u) => u.status === 'Active').length} active`,
      icon: Users,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Deals / Items',
      value: `${blackFridayCount} / ${products.length}`,
      sub: `${lowStockProducts.length} low stock`,
      icon: Sparkles,
      tone: 'bg-slate-900 text-blue-400',
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 flex items-center justify-between border-b border-slate-100">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm shadow-blue-600/20">
            <Smartphone className="w-4 h-4 text-white" />
          </div>
          <div className="leading-none">
            <span className="font-display font-extrabold text-slate-900 tracking-tight block">
              PHONETIX
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
              Admin Suite
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {sidebarItems.map((item) => {
          const active = activeTab === item.label;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setActiveTab(item.label);
                setMobileNavOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-3 sm:py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${
                active
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full tabular-price ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100 space-y-1.5 safe-area-pb">
        <Link
          to="/"
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors text-left"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200/80 hidden lg:flex flex-col fixed h-full z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Menu Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed top-0 left-0 h-full w-72 max-w-[85vw] bg-white shadow-2xl"
            >
              {sidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex-1 lg:ml-64 min-w-0 pb-24 lg:pb-8">
        <header className="bg-white/90 backdrop-blur-xl border-b border-slate-200/80 px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-20 gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden w-9 h-9 bg-slate-100/80 hover:bg-slate-200/70 rounded-xl text-slate-700 flex items-center justify-center shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Mobile Active Title */}
            <div className="lg:hidden min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 leading-none">
                Phonetix Admin
              </p>
              <p className="font-display font-extrabold text-slate-900 text-sm truncate">
                {activeTab}
              </p>
            </div>

            {/* Desktop Order Search */}
            <div className="relative max-w-md w-full hidden md:block">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search orders by ID, customer, payment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100/80 focus:bg-white border border-slate-200/80 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl transition-colors"
            >
              <span>Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm">
                {user.name[0]}
              </div>
              <span className="text-sm font-semibold text-slate-700 hidden sm:block">
                {user.name}
              </span>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 max-w-7xl mx-auto">
          {activeTab === 'Overview' && (
            <div className="space-y-5 sm:space-y-6">
              {/* Greeting + Quick Actions */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                    Admin Dashboard
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Manage products, banners, sections, orders, and users from any screen.
                  </p>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('Products')}
                    className="px-3.5 py-2.5 sm:py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    + Product
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('Banners')}
                    className="px-3.5 py-2.5 sm:py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    + Banner
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('Sections')}
                    className="px-3.5 py-2.5 sm:py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:border-blue-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    Sections
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('Users')}
                    className="px-3.5 py-2.5 sm:py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold hover:border-blue-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    Users
                  </button>
                </div>
              </div>

              {/* KPI Grid (2 cols on mobile, 4 on xl) */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                {stats.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-3.5 sm:p-5"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {stat.label}
                      </p>
                      <div
                        className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 ${stat.tone}`}
                      >
                        <stat.icon className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="tabular-price text-lg sm:text-2xl font-extrabold text-slate-900 truncate">
                      {stat.value}
                    </p>
                    <div className="flex items-center gap-1 mt-1 text-[11px] sm:text-xs font-semibold text-green-600">
                      <TrendingUp className="w-3 h-3 shrink-0" />
                      <span className="truncate">{stat.sub}</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Revenue Chart + Top Products */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 sm:gap-6">
                <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                        Revenue Performance
                      </h3>
                      <p className="text-xs text-slate-400">Current vs previous period</p>
                    </div>
                    <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold shrink-0">
                      <button
                        type="button"
                        onClick={() => setChartRange('weekly')}
                        className={`px-2.5 sm:px-3 py-1 rounded-lg transition-colors ${
                          chartRange === 'weekly'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500'
                        }`}
                      >
                        Weekly
                      </button>
                      <button
                        type="button"
                        onClick={() => setChartRange('monthly')}
                        className={`px-2.5 sm:px-3 py-1 rounded-lg transition-colors ${
                          chartRange === 'monthly'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500'
                        }`}
                      >
                        Monthly
                      </button>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={chartRange === 'weekly' ? weeklySales : monthlySales}>
                      <defs>
                        <linearGradient id="colorThis" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#94a3b8' }}
                        axisLine={false}
                        tickLine={false}
                        width={46}
                        tickFormatter={(v) => `₦${v / 1000000}M`}
                      />
                      <Tooltip
                        formatter={(value: number) => [formatPrice(value), '']}
                        contentStyle={{ borderRadius: '14px', border: '1px solid #e2e8f0', fontSize: '13px' }}
                      />
                      <Area type="monotone" dataKey="thisPeriod" stroke="#2563EB" strokeWidth={2.5} fill="url(#colorThis)" name="Current" />
                      <Line type="monotone" dataKey="lastPeriod" stroke="#cbd5e1" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Previous" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Top Selling Products */}
                <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">Top Selling</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('Products')}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      All {products.length}
                    </button>
                  </div>
                  <div className="space-y-3.5">
                    {topProducts.map((product, i) => (
                      <div key={product.id} className="flex items-center gap-3">
                        <span className="w-6 h-6 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 p-1 shrink-0">
                          <SmartImage src={product.image} alt={product.name} className="w-full h-full object-contain" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 truncate">{product.name}</p>
                          <p className="tabular-price text-xs text-slate-400">{formatPrice(product.price)}</p>
                        </div>
                        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full shrink-0">
                          {product.sold ?? 0} sold
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recent Orders + Category Mix + Low Stock */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 sm:gap-6">
                <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">Recent Orders</h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('Orders')}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      View all ({orders.length})
                    </button>
                  </div>

                  {/* Mobile Compact Order Cards */}
                  <div className="md:hidden space-y-2.5">
                    {filteredOrders.slice(0, 5).map((order) => (
                      <div
                        key={order.id}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-blue-600">{order.id}</p>
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {order.customer}
                          </p>
                          <p className="text-[11px] text-slate-400">{order.date}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="tabular-price text-sm font-bold text-slate-900">
                            {formatPrice(order.amount)}
                          </p>
                          <span
                            className={`inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[order.status]}`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                          <th className="text-left py-3 px-2 font-semibold">Order</th>
                          <th className="text-left py-3 px-2 font-semibold">Customer</th>
                          <th className="text-left py-3 px-2 font-semibold">Amount</th>
                          <th className="text-left py-3 px-2 font-semibold">Status</th>
                          <th className="text-left py-3 px-2 font-semibold">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.slice(0, 6).map((order) => (
                          <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors">
                            <td className="py-3 px-2 font-semibold text-blue-600">{order.id}</td>
                            <td className="py-3 px-2 text-slate-800 font-medium">{order.customer}</td>
                            <td className="py-3 px-2 tabular-price font-semibold">{formatPrice(order.amount)}</td>
                            <td className="py-3 px-2">
                              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColors[order.status]}`}>
                                {order.status}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-slate-400 text-xs">{order.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Right column: Category Mix + Low Stock */}
                <div className="space-y-5 sm:space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base mb-3">
                      Sales by Department
                    </h3>
                    <ResponsiveContainer width="100%" height={170}>
                      <PieChart>
                        <Pie data={categoryBreakdown} cx="50%" cy="50%" innerRadius={46} outerRadius={72} paddingAngle={2} dataKey="value">
                          {categoryBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `${value}%`} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5 mt-2">
                      {categoryBreakdown.slice(0, 5).map((cat) => (
                        <div key={cat.name} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                            <span className="text-slate-600">{cat.name}</span>
                          </div>
                          <span className="font-bold text-slate-800">{cat.value}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Low Stock Quick Restock */}
                  <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                      <h3 className="font-bold text-slate-900 text-sm">
                        Low Stock Alerts ({lowStockProducts.length})
                      </h3>
                    </div>
                    {lowStockProducts.length === 0 ? (
                      <p className="text-xs text-slate-500">All products are well stocked.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {lowStockProducts.slice(0, 4).map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-slate-700 font-medium truncate">{item.name}</span>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-red-600 font-bold">{item.stock} left</span>
                              <button
                                type="button"
                                onClick={() => {
                                  updateProduct(item.id, { stock: item.stock + 10 });
                                  toast.success(`Restocked +10 for ${item.name}`);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold"
                              >
                                <PackagePlus className="w-3.5 h-3.5" /> +10
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Products' && <ProductList />}
          {activeTab === 'Banners' && <BannerManager />}
          {activeTab === 'Sections' && <SectionBuilder />}
          {activeTab === 'Users' && <UsersManager />}
          {activeTab === 'Settings' && <StoreSettingsPanel />}

          {activeTab === 'Orders' && (
            <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 mb-5">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    Orders ({filteredOrders.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Search orders and update fulfillment status in real time.
                  </p>
                </div>

                {/* Mobile Search Input inside Orders */}
                <div className="relative md:hidden">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search order ID or customer..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {(['All', ...ORDER_STATUSES] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderStatusFilter(status)}
                      className={`px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                        orderStatusFilter === status
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Full-Touch Order Cards */}
              <div className="md:hidden space-y-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-3.5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-blue-600">{order.id}</p>
                        <p className="font-bold text-slate-900 text-sm truncate">
                          {order.customer}
                        </p>
                        <p className="text-xs text-slate-400 truncate">{order.email}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="tabular-price font-extrabold text-slate-900 text-sm">
                          {formatPrice(order.amount)}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{order.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-200/70">
                      <span className="text-xs font-medium text-slate-500">{order.payment}</span>
                      <select
                        aria-label={`Status for ${order.id}`}
                        value={order.status}
                        onChange={(e) => {
                          updateOrderStatus(order.id, e.target.value as Order['status']);
                          toast.success(`Order ${order.id} marked as ${e.target.value}`);
                        }}
                        className={`text-xs font-bold px-3 py-2 rounded-xl border-none outline-none cursor-pointer ${statusColors[order.status]}`}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st} className="bg-white text-slate-900">
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
                {filteredOrders.length === 0 && (
                  <div className="py-10 text-center text-sm text-slate-500">
                    No matching orders found.
                  </div>
                )}
              </div>

              {/* Desktop Orders Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase text-slate-500">
                      <th className="text-left py-3 px-4 font-semibold rounded-tl-xl">Order</th>
                      <th className="text-left py-3 px-4 font-semibold">Customer</th>
                      <th className="text-left py-3 px-4 font-semibold">Payment</th>
                      <th className="text-left py-3 px-4 font-semibold">Amount</th>
                      <th className="text-left py-3 px-4 font-semibold">Date</th>
                      <th className="text-left py-3 px-4 font-semibold rounded-tr-xl">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50/70">
                        <td className="py-3.5 px-4 font-bold text-blue-600">{order.id}</td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-slate-900">{order.customer}</p>
                          <p className="text-xs text-slate-400">{order.email}</p>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{order.payment}</td>
                        <td className="py-3.5 px-4 tabular-price font-bold text-slate-900">
                          {formatPrice(order.amount)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 text-xs">{order.date}</td>
                        <td className="py-3.5 px-4">
                          <select
                            aria-label={`Status for ${order.id}`}
                            value={order.status}
                            onChange={(e) => {
                              updateOrderStatus(order.id, e.target.value as Order['status']);
                              toast.success(`Order ${order.id} marked as ${e.target.value}`);
                            }}
                            className={`text-xs font-semibold px-2.5 py-1.5 rounded-xl border-none outline-none cursor-pointer ${statusColors[order.status]}`}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st} className="bg-white text-slate-900">
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Frosted Mobile Admin Bottom Navigation Bar */}
      <nav
        aria-label="Mobile admin navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/92 backdrop-blur-xl border-t border-slate-200/80 z-40 safe-area-pb shadow-lg"
      >
        <div className="grid grid-cols-5 h-16">
          {mobilePrimaryTabs.map((item) => {
            const active = activeTab === item.label;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setActiveTab(item.label);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-mobile-tab"
                    transition={{ type: 'spring', bounce: 0.25, duration: 0.35 }}
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-blue-600"
                  />
                )}
                <item.icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className={`relative flex flex-col items-center justify-center gap-0.5 transition-colors ${
              isSecondaryTab ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {isSecondaryTab && (
              <motion.span
                layoutId="admin-mobile-tab"
                transition={{ type: 'spring', bounce: 0.25, duration: 0.35 }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-blue-600"
              />
            )}
            <Layers className="w-5 h-5" />
            <span className="text-[10px] font-semibold">More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

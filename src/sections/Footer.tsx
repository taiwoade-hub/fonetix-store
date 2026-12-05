import { Link } from 'react-router-dom';
import {
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  Smartphone,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { getCategoryUrl } from '../lib/format';

export function Footer() {
  const { categories, settings } = useData();
  const year = new Date().getFullYear();

  const quickLinks = [
    { title: 'All Products', to: '/products' },
    { title: 'Flash Deals', to: '/products?deal=true' },
    { title: 'Shopping Cart', to: '/cart' },
    { title: 'Sign In / Account', to: '/login' },
  ];

  const socialLinks = [
    { label: 'Facebook', icon: Facebook, href: 'https://facebook.com' },
    { label: 'Twitter', icon: Twitter, href: 'https://twitter.com' },
    { label: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
    { label: 'YouTube', icon: Youtube, href: 'https://youtube.com' },
  ];

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm shadow-blue-600/30">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-white font-extrabold text-xl tracking-tight">
                PHONETIX
              </span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Smart Tech. Smarter Prices. Your trusted destination for 100% original smartphones,
              laptops, audio, and power essentials with fast nationwide delivery.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  aria-label={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500/60 hover:bg-blue-600 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                >
                  <item.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
              Departments
            </h3>
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={getCategoryUrl(cat.name)}
                    className="text-slate-400 hover:text-blue-400 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
              Store
            </h3>
            <ul className="space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.title}>
                  <Link
                    to={link.to}
                    className="text-slate-400 hover:text-blue-400 transition-colors"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-white text-xs font-bold uppercase tracking-wider mb-4">
              Contact & Support
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <a href={`tel:${settings.supportPhone}`} className="hover:text-white transition-colors">
                  {settings.supportPhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <a href={`mailto:${settings.supportEmail}`} className="hover:text-white transition-colors">
                  {settings.supportEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>Lagos & Abuja Experience Hubs, Nationwide Delivery</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {year} Phonetix. All rights reserved.</p>
          <p className="text-slate-500">Original Tech · Verified Warranty · Secure Checkout</p>
        </div>
      </div>
    </footer>
  );
}

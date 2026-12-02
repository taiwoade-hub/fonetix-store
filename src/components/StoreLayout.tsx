import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AnnouncementBar } from '../sections/AnnouncementBar';
import { Header } from '../sections/Header';
import { Footer } from '../sections/Footer';
import { MobileBottomNav } from '../sections/MobileBottomNav';

interface StoreLayoutProps {
  children: ReactNode;
  showAnnouncement?: boolean;
}

export function StoreLayout({ children, showAnnouncement = false }: StoreLayoutProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 pb-20 md:pb-0">
      {showAnnouncement && <AnnouncementBar />}
      <Header />
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        {children}
      </motion.div>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}

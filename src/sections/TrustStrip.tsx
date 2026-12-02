import { Truck, ShieldCheck, RefreshCw, Headset } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  { icon: Truck, title: 'Free Nationwide Delivery', subtitle: 'On orders above ₦200,000' },
  { icon: ShieldCheck, title: '100% Original Products', subtitle: 'Verified warranty included' },
  { icon: RefreshCw, title: '30-Day Easy Returns', subtitle: 'Fast & hassle-free exchanges' },
  { icon: Headset, title: '24/7 Tech Support', subtitle: 'Real specialists ready to help' },
];

export function TrustStrip() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ delay: i * 0.05, duration: 0.3 }}
            className="flex items-center gap-3.5 bg-white rounded-2xl p-4 border border-slate-200/75 shadow-soft hover:border-blue-200/80 transition-colors"
          >
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
              <feature.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug">
                {feature.title}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-1">
                {feature.subtitle}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

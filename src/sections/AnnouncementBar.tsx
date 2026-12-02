import { Truck, CreditCard, Flame, ShieldCheck } from 'lucide-react';
import { useData } from '../context/DataContext';

const icons = [Flame, Truck, CreditCard, ShieldCheck];

export function AnnouncementBar() {
  const { settings } = useData();
  const messages =
    settings.announcements.length > 0
      ? settings.announcements
      : ['Free Nationwide Delivery on orders above ₦200,000'];

  const repeated = [...messages, ...messages];

  return (
    <div className="bg-slate-950 text-slate-100 text-xs h-9 flex items-center overflow-hidden border-b border-slate-800/80 pause-on-hover">
      <div className="marquee-track flex items-center whitespace-nowrap animate-marquee will-change-transform">
        {[0, 1].map((groupIndex) => (
          <div
            key={groupIndex}
            className="flex items-center shrink-0"
            aria-hidden={groupIndex === 1}
          >
            {repeated.map((text, i) => {
              const Icon = icons[i % icons.length];
              return (
                <div key={`${groupIndex}-${i}`} className="flex items-center gap-2 shrink-0 px-5">
                  <Icon className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span className="font-medium tracking-wide">{text}</span>
                  <span className="text-slate-700 ml-5">•</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

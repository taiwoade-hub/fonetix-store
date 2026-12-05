import { useState } from 'react';
import { Plus, Trash2, Sparkles, RotateCcw, Megaphone, Save } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { toast } from 'sonner';

export function StoreSettingsPanel() {
  const { settings, updateSettings, resetStorefrontDefaults } = useData();
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const [phone, setPhone] = useState(settings.supportPhone);
  const [email, setEmail] = useState(settings.supportEmail);
  const [threshold, setThreshold] = useState(settings.freeDeliveryThreshold);

  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnouncement.trim()) return;
    updateSettings({
      announcements: [newAnnouncement.trim(), ...settings.announcements],
    });
    setNewAnnouncement('');
    toast.success('Announcement added to top ticker');
  };

  const removeAnnouncement = (index: number) => {
    updateSettings({
      announcements: settings.announcements.filter((_, i) => i !== index),
    });
    toast.success('Announcement removed');
  };

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      supportPhone: phone.trim(),
      supportEmail: email.trim(),
      freeDeliveryThreshold: Number(threshold) || 200000,
    });
    toast.success('Store settings saved');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* Campaign & Announcements */}
      <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-950 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600/25 border border-blue-500/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-blue-400" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm">Black Friday Mode</p>
              <p className="text-xs text-slate-400">
                Shows Black Friday shortcut pill in navigation
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              updateSettings({ blackFridayMode: !settings.blackFridayMode });
              toast.success(
                settings.blackFridayMode ? 'Black Friday badge hidden' : 'Black Friday mode active!'
              );
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors shrink-0 ${
              settings.blackFridayMode
                ? 'bg-blue-600 text-white hover:bg-blue-500'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {settings.blackFridayMode ? 'Active' : 'Off'}
          </button>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-3">
            <Megaphone className="w-4 h-4 text-blue-600" />
            <h3 className="font-bold text-slate-900">Top Announcement Ticker</h3>
          </div>
          <form onSubmit={handleAddAnnouncement} className="flex flex-col sm:flex-row gap-2 mb-4">
            <input
              type="text"
              value={newAnnouncement}
              onChange={(e) => setNewAnnouncement(e.target.value)}
              placeholder="e.g. CHRISTMAS SALE: Free gift wrap today!"
              className="flex-1 border border-slate-200 rounded-xl px-3.5 py-3 text-sm focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shrink-0"
            >
              <Plus className="w-4 h-4" /> Add
            </button>
          </form>

          <div className="space-y-2">
            {settings.announcements.map((msg, i) => (
              <div
                key={`${msg}-${i}`}
                className="flex items-center justify-between gap-3 bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-3 text-sm"
              >
                <span className="text-slate-700 line-clamp-2">{msg}</span>
                <button
                  type="button"
                  onClick={() => removeAnnouncement(i)}
                  aria-label="Delete announcement"
                  className="w-9 h-9 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact & Layout Defaults */}
      <div className="space-y-4 sm:space-y-6">
        <form
          onSubmit={handleSaveGeneral}
          className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6 space-y-4"
        >
          <h3 className="font-bold text-slate-900 text-lg">Storefront Information</h3>
          <div>
            <label className="text-xs font-semibold text-slate-600">Support Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">Support Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-600">
              Free Delivery Threshold (₦)
            </label>
            <input
              type="number"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="mt-1 w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors"
          >
            <Save className="w-4 h-4" /> Save Settings
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200/75 shadow-soft p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Reset Storefront Layout</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Restores default homepage sections, hero slides, and promo banners.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Restore default storefront sections and banners?')) {
                resetStorefrontDefaults();
                toast.success('Storefront defaults restored');
              }
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 sm:py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
          </button>
        </div>
      </div>
    </div>
  );
}

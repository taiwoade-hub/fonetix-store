import { lazy, Suspense, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldAlert,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRateLimitState } from '../lib/security';
import { toast } from 'sonner';

// AdminDashboard + charts chunk is ONLY downloaded AFTER HMAC-verified admin authentication
const AdminDashboard = lazy(() =>
  import('./AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

function AdminLoadingFallback() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-300">
      <div className="w-9 h-9 rounded-full border-[3px] border-blue-500/25 border-t-blue-500 animate-spin" />
      <p className="text-xs font-semibold tracking-wider uppercase text-slate-400">
        Unlocking Admin Workspace...
      </p>
    </div>
  );
}

export function AdminPortal() {
  const { isAdmin, loginAdmin, authProviderMode } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [lockSeconds, setLockSeconds] = useState<number>(
    () => getRateLimitState('admin').remainingSeconds
  );

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  if (isAdmin) {
    return (
      <Suspense fallback={<AdminLoadingFallback />}>
        <AdminDashboard />
      </Suspense>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0 || isVerifying) return;
    setIsVerifying(true);

    const res = await loginAdmin(email, password, passcode);
    setIsVerifying(false);

    if (res.ok) {
      setPassword('');
      setPasscode('');
      toast.success('Admin session verified');
    } else {
      setPassword('');
      setPasscode('');
      if (res.lockedSeconds) {
        setLockSeconds(res.lockedSeconds);
      }
      toast.error(res.error || 'Access denied');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-1/4 w-96 h-96 rounded-full bg-blue-600/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-1/4 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl"
      />

      <div className="w-full max-w-md mb-4 relative z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Storefront
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative z-10 w-full max-w-md bg-slate-900/90 backdrop-blur-xl rounded-3xl border border-slate-800 p-7 sm:p-8 shadow-2xl"
      >
        <div className="text-center mb-6">
          <div className="w-13 h-13 w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto mb-3.5">
            <Lock className="w-6 h-6" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700 mb-2">
            <ShieldCheck className="w-3 h-3 text-blue-400" />
            {authProviderMode === 'supabase' ? 'Supabase JWT + 2FA' : 'Vault PBKDF2 + 2FA'}
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">Restricted Console</h1>
          <p className="text-xs text-slate-400 mt-1">
            Authorized personnel only. All access attempts are logged.
          </p>
        </div>

        {lockSeconds > 0 && (
          <div className="mb-5 p-3.5 rounded-2xl bg-red-500/15 border border-red-500/35 flex items-center gap-2.5 text-xs font-semibold text-red-200">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <span>
              Security lockout active due to repeated failed attempts. Retry in{' '}
              <strong className="tabular-price">{lockSeconds}s</strong>.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Administrator Email
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={lockSeconds > 0 || isVerifying}
              placeholder="operator@domain"
              className="w-full bg-slate-950/90 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition-all disabled:opacity-50"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={lockSeconds > 0 || isVerifying}
                placeholder="••••••••••••"
                className="w-full bg-slate-950/90 border border-slate-700 focus:border-blue-500 rounded-xl px-4 py-3 pr-11 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition-all disabled:opacity-50"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              6-Digit Security Passcode (2FA)
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                autoComplete="one-time-code"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                disabled={lockSeconds > 0 || isVerifying}
                placeholder="6-digit code"
                className="w-full bg-slate-950/90 border border-slate-700 focus:border-blue-500 rounded-xl pl-10 pr-4 py-3 text-sm text-white tracking-[0.3em] placeholder:tracking-normal placeholder:text-slate-600 focus:outline-none focus:ring-4 focus:ring-blue-500/15 transition-all disabled:opacity-50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={lockSeconds > 0 || isVerifying || passcode.length !== 6}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-blue-600/20 mt-2"
          >
            <Lock className="w-4 h-4" />
            {isVerifying ? 'Verifying Cryptographic Proof...' : 'Verify & Unlock Console'}
          </button>
        </form>

        <p className="text-[11px] text-slate-500 text-center mt-6 leading-relaxed">
          Volatile memory session · Auto-locks after 15 min idle · Never stored in localStorage
        </p>
      </motion.div>
    </div>
  );
}

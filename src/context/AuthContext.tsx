import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import type { ReactNode } from 'react';
import { safeStorageGet, safeStorageSet } from '../lib/format';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  ADMIN_IDLE_TIMEOUT_MS,
  appendAuditLog,
  derivePbkdf2Hex,
  getRateLimitState,
  issueSignedAdminSession,
  recordFailedAttempt,
  resetEphemeralAdminKey,
  resetRateLimit,
  sanitizeText,
  timingSafeEqualHex,
  verifySignedAdminSession,
  type SignedAdminSession,
} from '../lib/security';

export interface CustomerUser {
  name: string;
  email: string;
  role: 'customer';
}

export interface AuthResult {
  ok: boolean;
  error?: string;
  lockedSeconds?: number;
}

interface StoredCustomerAccount {
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
}

interface AuthContextType {
  // Customer session (strictly non-admin)
  user: { name: string; email: string; role: 'customer' | 'admin' } | null;
  isAdmin: boolean;
  adminSession: SignedAdminSession | null;
  adminSecondsLeft: number;
  authProviderMode: 'supabase' | 'vault';

  // Separate customer & admin flows
  loginCustomer: (email: string, password: string) => Promise<AuthResult>;
  registerCustomer: (name: string, email: string, password: string) => Promise<AuthResult>;
  loginAdmin: (email: string, password: string, passcode: string) => Promise<AuthResult>;
  lockAdminSession: (reason?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Pre-derived PBKDF2-HMAC-SHA256 (150,000 iterations) digests — zero plaintext passwords in code
const ADMIN_EMAIL = (
  (import.meta.env.VITE_ADMIN_EMAIL as string | undefined)?.trim() || 'admin@phonetix.ng'
).toLowerCase();
const ADMIN_PW_SALT = 'phx_v2_adm_pw_salt_9f4k2';
const ADMIN_PW_HASH =
  (import.meta.env.VITE_ADMIN_PASS_HASH as string | undefined)?.trim() ||
  '693d9f0874463ed44286ba38d0dc43c87acefc5063cd9136fa72cc87d19b3e21';

const ADMIN_PIN_SALT = 'phx_v2_adm_pin_salt_7c1m8';
const ADMIN_PIN_HASH =
  (import.meta.env.VITE_ADMIN_PIN_HASH as string | undefined)?.trim() ||
  '6ac0f686bd8ab284bf67ef4bf72b3cc036f7da2479cdd089c63b5510300a3be1';

const DEFAULT_CUSTOMER_ACCOUNTS: StoredCustomerAccount[] = [
  {
    name: 'Demo Customer',
    email: 'user@phonetix.ng',
    salt: 'phx_v2_usr_pw_salt_3q8r5',
    passwordHash: '7ed62def5684166256b04acd24ef87c340b447514c34b961f2417d087500907c',
  },
];

function loadCustomerSession(): CustomerUser | null {
  // Scrub legacy insecure storage key if present
  try {
    localStorage.removeItem('phx_user');
  } catch {
    // ignore
  }
  const raw = safeStorageGet<{ name?: unknown; email?: unknown } | null>('phx_customer', null);
  if (!raw || typeof raw.email !== 'string' || typeof raw.name !== 'string') {
    return null;
  }
  // Hard-coerce role to 'customer' — tampering localStorage can NEVER escalate privileges
  return {
    name: sanitizeText(raw.name, 60),
    email: sanitizeText(raw.email, 120).toLowerCase(),
    role: 'customer',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<CustomerUser | null>(() => loadCustomerSession());

  // Admin session lives strictly in volatile memory + non-extractable HMAC signature (never localStorage)
  const [adminSession, setAdminSession] = useState<SignedAdminSession | null>(null);
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [adminSecondsLeft, setAdminSecondsLeft] = useState(0);
  const lastActivityRef = useRef<number>(0);

  const [customerAccounts, setCustomerAccounts] = useState<StoredCustomerAccount[]>(() => {
    const saved = safeStorageGet<StoredCustomerAccount[] | null>('phx_customer_accounts', null);
    if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_CUSTOMER_ACCOUNTS;
    const savedEmails = new Set(saved.map((a) => a.email.toLowerCase()));
    const missing = DEFAULT_CUSTOMER_ACCOUNTS.filter(
      (a) => !savedEmails.has(a.email.toLowerCase())
    );
    return [...saved, ...missing];
  });

  useEffect(() => {
    safeStorageSet('phx_customer_accounts', customerAccounts);
  }, [customerAccounts]);

  useEffect(() => {
    if (customer) {
      safeStorageSet('phx_customer', { name: customer.name, email: customer.email });
    } else {
      try {
        localStorage.removeItem('phx_customer');
      } catch {
        // ignore
      }
    }
  }, [customer]);

  const lockAdminSession = useCallback(
    (reason = 'Manual lock') => {
      if (adminSession) {
        appendAuditLog('info', 'Admin session locked', adminSession.email, reason);
      }
      setAdminSession(null);
      setIsAdminVerified(false);
      setAdminSecondsLeft(0);
      resetEphemeralAdminKey();
      if (supabase) {
        void supabase.auth.signOut();
      }
    },
    [adminSession]
  );

  // Continuous HMAC verification, absolute expiry, and 15-min idle auto-lock
  useEffect(() => {
    if (!adminSession) return;

    let cancelled = false;
    const bumpActivity = () => {
      lastActivityRef.current = Date.now();
    };
    bumpActivity();

    const events: (keyof WindowEventMap)[] = ['mousemove', 'keydown', 'click', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, bumpActivity, { passive: true }));

    const interval = setInterval(async () => {
      const valid = await verifySignedAdminSession(adminSession);
      if (cancelled) return;
      const idleMs = Date.now() - lastActivityRef.current;
      const remainingMs = adminSession.expiresAt - Date.now();

      if (!valid || remainingMs <= 0) {
        lockAdminSession('Session expired or invalid signature');
        return;
      }
      if (idleMs >= ADMIN_IDLE_TIMEOUT_MS) {
        lockAdminSession('Idle timeout (15m inactivity)');
        return;
      }
      setAdminSecondsLeft(Math.ceil(remainingMs / 1000));
    }, 1000);

    return () => {
      cancelled = true;
      clearInterval(interval);
      events.forEach((ev) => window.removeEventListener(ev, bumpActivity));
    };
  }, [adminSession, lockAdminSession]);

  const loginCustomer = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const rl = getRateLimitState('customer');
      if (rl.isLocked) {
        return {
          ok: false,
          error: `Too many failed attempts. Try again in ${rl.remainingSeconds}s.`,
          lockedSeconds: rl.remainingSeconds,
        };
      }

      const normalized = sanitizeText(email, 120).toLowerCase();

      // Explicitly reject admin logins on the public customer portal
      if (normalized === ADMIN_EMAIL) {
        const next = recordFailedAttempt('customer');
        appendAuditLog('warn', 'Admin email attempted on public customer login', normalized);
        return {
          ok: false,
          error: 'Invalid email or password.',
          lockedSeconds: next.locked ? next.remainingSeconds : undefined,
        };
      }

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalized,
          password,
        });
        if (error || !data.user) {
          const next = recordFailedAttempt('customer');
          return {
            ok: false,
            error: next.locked
              ? `Account temporarily locked for ${next.remainingSeconds}s.`
              : 'Invalid email or password.',
            lockedSeconds: next.locked ? next.remainingSeconds : undefined,
          };
        }
        resetRateLimit('customer');
        const displayName =
          (data.user.user_metadata?.name as string | undefined) ||
          normalized.split('@')[0];
        setCustomer({ name: sanitizeText(displayName, 60), email: normalized, role: 'customer' });
        return { ok: true };
      }

      const account = customerAccounts.find((a) => a.email.toLowerCase() === normalized);
      // Always derive PBKDF2 even when account is missing to mitigate timing enumeration
      const salt = account?.salt || 'phx_dummy_salt_timing_guard';
      const expected = account?.passwordHash || '0'.repeat(64);
      const derived = await derivePbkdf2Hex(password, salt);

      if (!account || !timingSafeEqualHex(derived, expected)) {
        const next = recordFailedAttempt('customer');
        return {
          ok: false,
          error: next.locked
            ? `Too many failed attempts. Locked for ${next.remainingSeconds}s.`
            : `Invalid email or password. (${next.attemptsLeft} attempts left)`,
          lockedSeconds: next.locked ? next.remainingSeconds : undefined,
        };
      }

      resetRateLimit('customer');
      setCustomer({ name: account.name, email: account.email, role: 'customer' });
      return { ok: true };
    },
    [customerAccounts]
  );

  const registerCustomer = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const cleanName = sanitizeText(name, 60);
      const normalized = sanitizeText(email, 120).toLowerCase();

      if (!cleanName || cleanName.length < 2) {
        return { ok: false, error: 'Please enter your full name.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      if (password.length < 8) {
        return { ok: false, error: 'Password must be at least 8 characters.' };
      }
      if (normalized === ADMIN_EMAIL) {
        return { ok: false, error: 'This email address is not available.' };
      }
      if (customerAccounts.some((a) => a.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }

      const saltBytes = new Uint8Array(12);
      crypto.getRandomValues(saltBytes);
      const salt = Array.from(saltBytes, (b) => b.toString(16).padStart(2, '0')).join('');
      const passwordHash = await derivePbkdf2Hex(password, salt);

      setCustomerAccounts((prev) => [
        ...prev,
        { name: cleanName, email: normalized, salt, passwordHash },
      ]);
      setCustomer({ name: cleanName, email: normalized, role: 'customer' });
      return { ok: true };
    },
    [customerAccounts]
  );

  const loginAdmin = useCallback(
    async (email: string, password: string, passcode: string): Promise<AuthResult> => {
      const rl = getRateLimitState('admin');
      if (rl.isLocked) {
        appendAuditLog('critical', 'Admin login blocked by rate limiter', email || 'unknown');
        return {
          ok: false,
          error: `Security lockout active. Retry in ${rl.remainingSeconds}s.`,
          lockedSeconds: rl.remainingSeconds,
        };
      }

      const normalized = sanitizeText(email, 120).toLowerCase();
      const cleanPin = passcode.trim();

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalized,
          password,
        });
        const pinDerived = await derivePbkdf2Hex(cleanPin, ADMIN_PIN_SALT);
        const pinOk = timingSafeEqualHex(pinDerived, ADMIN_PIN_HASH);
        const serverRole = data.user?.app_metadata?.role;

        if (error || !data.user || serverRole !== 'admin' || !pinOk) {
          void supabase.auth.signOut();
          const next = recordFailedAttempt('admin');
          appendAuditLog(
            next.locked ? 'critical' : 'warn',
            'Failed Supabase admin authentication',
            normalized,
            next.locked ? 'Triggered lockout' : `${next.attemptsLeft} attempts left`
          );
          return {
            ok: false,
            error: next.locked
              ? `Too many failed attempts. Portal locked for ${Math.ceil(next.remainingSeconds / 60)} min.`
              : 'Authentication failed.',
            lockedSeconds: next.locked ? next.remainingSeconds : undefined,
          };
        }

        resetRateLimit('admin');
        const displayName =
          (data.user.user_metadata?.name as string | undefined) || 'Admin User';
        const signed = await issueSignedAdminSession(
          normalized,
          sanitizeText(displayName, 60),
          'supabase'
        );
        const verified = await verifySignedAdminSession(signed);
        setAdminSession(signed);
        setIsAdminVerified(verified);
        setAdminSecondsLeft(Math.ceil((signed.expiresAt - Date.now()) / 1000));
        appendAuditLog('info', 'Admin authenticated via Supabase JWT + 2FA PIN', normalized);
        return { ok: true };
      }

      // Hardened local Vault verification: PBKDF2-HMAC-SHA256 (150k iters) + constant-time compare
      const [derivedPw, derivedPin] = await Promise.all([
        derivePbkdf2Hex(password, ADMIN_PW_SALT),
        derivePbkdf2Hex(cleanPin, ADMIN_PIN_SALT),
      ]);

      const emailOk = normalized === ADMIN_EMAIL;
      const pwOk = timingSafeEqualHex(derivedPw, ADMIN_PW_HASH);
      const pinOk = timingSafeEqualHex(derivedPin, ADMIN_PIN_HASH);

      if (!emailOk || !pwOk || !pinOk) {
        const next = recordFailedAttempt('admin');
        appendAuditLog(
          next.locked ? 'critical' : 'warn',
          'Failed admin vault login attempt',
          normalized || 'empty',
          next.locked ? 'Triggered lockout' : `${next.attemptsLeft} attempts left`
        );
        return {
          ok: false,
          error: next.locked
            ? `Security lockout triggered (${Math.ceil(next.remainingSeconds / 60)} min).`
            : 'Invalid credentials or security passcode.',
          lockedSeconds: next.locked ? next.remainingSeconds : undefined,
        };
      }

      resetRateLimit('admin');
      const signed = await issueSignedAdminSession(normalized, 'Admin User', 'vault');
      const verified = await verifySignedAdminSession(signed);
      setAdminSession(signed);
      setIsAdminVerified(verified);
      setAdminSecondsLeft(Math.ceil((signed.expiresAt - Date.now()) / 1000));
      appendAuditLog('info', 'Admin authenticated via Vault PBKDF2 + 2FA PIN', normalized);
      return { ok: true };
    },
    []
  );

  const logout = useCallback(() => {
    setCustomer(null);
    if (adminSession) {
      lockAdminSession('Signed out');
    }
  }, [adminSession, lockAdminSession]);

  const activeUser =
    isAdminVerified && adminSession
      ? { name: adminSession.name, email: adminSession.email, role: 'admin' as const }
      : customer;

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        isAdmin: Boolean(isAdminVerified && adminSession),
        adminSession: isAdminVerified ? adminSession : null,
        adminSecondsLeft,
        authProviderMode: isSupabaseConfigured ? 'supabase' : 'vault',
        loginCustomer,
        registerCustomer,
        loginAdmin,
        lockAdminSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

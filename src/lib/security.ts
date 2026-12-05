// Core client-side defense-in-depth security utilities:
// - PBKDF2-HMAC-SHA256 key derivation & constant-time hex comparison
// - Ephemeral non-extractable HMAC-SHA256 admin session verification
// - Brute-force rate limiting & lockout
// - Strict URL, Image, Text, and Prototype-Pollution sanitizers
// - Security Audit Logger

export const ADMIN_SESSION_MAX_MS = 30 * 60 * 1000; // 30 min absolute session
export const ADMIN_IDLE_TIMEOUT_MS = 15 * 60 * 1000; // 15 min idle auto-lock

const FORBIDDEN_ADMIN_PATHS = new Set([
  '/',
  '/admin',
  '/administrator',
  '/wp-admin',
  '/dashboard',
  '/login',
  '/products',
  '/cart',
  '/checkout',
]);

function resolveAdminPortalPath(): string {
  const raw = (import.meta.env.VITE_ADMIN_PORTAL_PATH as string | undefined)?.trim();
  if (raw && /^\/[a-zA-Z0-9_-]{8,64}$/.test(raw) && !FORBIDDEN_ADMIN_PATHS.has(raw.toLowerCase())) {
    return raw;
  }
  return '/phx-vault-84x9';
}

export const ADMIN_PORTAL_PATH = resolveAdminPortalPath();

// ---- Prototype-Pollution-Safe JSON Parsing ----

const BLOCKED_JSON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw, (key, value) => {
      if (BLOCKED_JSON_KEYS.has(key)) return undefined;
      return value;
    });
    return parsed === null || parsed === undefined ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

// ---- Input, URL & Image Sanitizers ----

function hasControlChars(str: string): boolean {
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

function stripControlChars(str: string): string {
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    const isAllowedWhitespace = code === 0x09 || code === 0x0a || code === 0x0d;
    if ((code >= 0x20 && code !== 0x7f) || isAllowedWhitespace) {
      out += str[i];
    }
  }
  return out;
}

export function sanitizeText(value: string, maxLength = 500): string {
  return stripControlChars(value)
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeUrl(url: string | undefined, fallback = '/products'): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;

  // Reject protocol-relative URLs (//evil.com) or control characters
  if (trimmed.startsWith('//') || hasControlChars(trimmed)) {
    return fallback;
  }

  // Allow safe internal app paths
  if (trimmed.startsWith('/') && !trimmed.startsWith('/\\')) {
    return trimmed;
  }

  // Allow strictly HTTPS external URLs only
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // invalid URL
  }
  return fallback;
}

const SAFE_RASTER_DATA_URI = /^data:image\/(webp|jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeImageSrc(src: string | undefined, fallback = ''): string {
  if (!src) return fallback;
  const trimmed = src.trim();
  if (!trimmed || hasControlChars(trimmed)) return fallback;

  // Strictly block SVG data URIs (can execute embedded <script> XSS)
  if (/^data:image\/svg/i.test(trimmed)) return fallback;

  // Allow safe raster data URIs produced by our canvas compressor
  if (SAFE_RASTER_DATA_URI.test(trimmed)) {
    return trimmed;
  }

  // Allow local storefront assets (no directory traversal '..')
  if (
    (trimmed.startsWith('/images/') || trimmed.startsWith('./images/')) &&
    !trimmed.includes('..')
  ) {
    return trimmed;
  }

  // Allow strictly HTTPS remote images
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // invalid
  }

  return fallback;
}

// ---- Web Crypto PBKDF2-SHA256 & Constant-Time Comparison ----

export async function derivePbkdf2Hex(
  secret: string,
  salt: string,
  iterations = 150_000
): Promise<string> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(salt),
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(derivedBits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

// ---- Ephemeral In-Memory HMAC-SHA256 Admin Session Token ----

let ephemeralHmacKeyPromise: Promise<CryptoKey> | null = null;

function getEphemeralKey(): Promise<CryptoKey> {
  if (!ephemeralHmacKeyPromise) {
    ephemeralHmacKeyPromise = crypto.subtle.generateKey(
      { name: 'HMAC', hash: 'SHA-256' },
      false, // non-extractable: cannot be read out even by JS
      ['sign', 'verify']
    );
  }
  return ephemeralHmacKeyPromise;
}

export interface SignedAdminSession {
  email: string;
  name: string;
  role: 'admin';
  issuedAt: number;
  expiresAt: number;
  nonce: string;
  signature: string;
  provider: 'supabase' | 'vault';
}

function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function buildCanonicalPayload(
  s: Omit<SignedAdminSession, 'signature'>
): Uint8Array<ArrayBuffer> {
  const payload = `${s.email}|${s.name}|${s.role}|${s.issuedAt}|${s.expiresAt}|${s.nonce}|${s.provider}`;
  return new TextEncoder().encode(payload);
}

export async function issueSignedAdminSession(
  email: string,
  name: string,
  provider: 'supabase' | 'vault'
): Promise<SignedAdminSession> {
  const now = Date.now();
  const unsigned: Omit<SignedAdminSession, 'signature'> = {
    email,
    name,
    role: 'admin',
    issuedAt: now,
    expiresAt: now + ADMIN_SESSION_MAX_MS,
    nonce: createNonce(),
    provider,
  };
  const key = await getEphemeralKey();
  const sigBuf = await crypto.subtle.sign('HMAC', key, buildCanonicalPayload(unsigned));
  const signature = Array.from(new Uint8Array(sigBuf), (b) =>
    b.toString(16).padStart(2, '0')
  ).join('');
  return { ...unsigned, signature };
}

export async function verifySignedAdminSession(
  session: SignedAdminSession | null
): Promise<boolean> {
  if (!session || session.role !== 'admin') return false;
  if (Date.now() > session.expiresAt) return false;
  try {
    const key = await getEphemeralKey();
    const sigBytes = new Uint8Array(
      (session.signature.match(/.{2}/g) || []).map((hex) => parseInt(hex, 16))
    );
    const { signature: _ignored, ...unsigned } = session;
    void _ignored;
    return await crypto.subtle.verify('HMAC', key, sigBytes, buildCanonicalPayload(unsigned));
  } catch {
    return false;
  }
}

export function resetEphemeralAdminKey(): void {
  ephemeralHmacKeyPromise = null;
}

// ---- Brute-Force Rate Limiting & Lockout ----

interface RateLimitRecord {
  attempts: number;
  lockedUntil: number;
  lockCount: number;
}

const MAX_ATTEMPTS = 5;

export function getRateLimitState(scope: 'admin' | 'customer'): {
  isLocked: boolean;
  remainingSeconds: number;
  attemptsLeft: number;
} {
  const key = `phx_rl_${scope}`;
  const rec = safeParseJson<RateLimitRecord>(
    typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null,
    { attempts: 0, lockedUntil: 0, lockCount: 0 }
  );
  const now = Date.now();
  if (rec.lockedUntil > now) {
    return {
      isLocked: true,
      remainingSeconds: Math.ceil((rec.lockedUntil - now) / 1000),
      attemptsLeft: 0,
    };
  }
  return {
    isLocked: false,
    remainingSeconds: 0,
    attemptsLeft: Math.max(0, MAX_ATTEMPTS - rec.attempts),
  };
}

export function recordFailedAttempt(scope: 'admin' | 'customer'): {
  locked: boolean;
  remainingSeconds: number;
  attemptsLeft: number;
} {
  const key = `phx_rl_${scope}`;
  const rec = safeParseJson<RateLimitRecord>(
    typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null,
    { attempts: 0, lockedUntil: 0, lockCount: 0 }
  );
  const now = Date.now();
  const baseAttempts = rec.lockedUntil > 0 && rec.lockedUntil <= now ? 0 : rec.attempts;
  const nextAttempts = baseAttempts + 1;

  if (nextAttempts >= MAX_ATTEMPTS) {
    const nextLockCount = rec.lockCount + 1;
    const lockoutMs = nextLockCount >= 2 ? 15 * 60 * 1000 : 5 * 60 * 1000;
    const nextRec: RateLimitRecord = {
      attempts: nextAttempts,
      lockedUntil: now + lockoutMs,
      lockCount: nextLockCount,
    };
    try {
      localStorage.setItem(key, JSON.stringify(nextRec));
    } catch {
      // ignore
    }
    return {
      locked: true,
      remainingSeconds: Math.ceil(lockoutMs / 1000),
      attemptsLeft: 0,
    };
  }

  const nextRec: RateLimitRecord = {
    attempts: nextAttempts,
    lockedUntil: 0,
    lockCount: rec.lockCount,
  };
  try {
    localStorage.setItem(key, JSON.stringify(nextRec));
  } catch {
    // ignore
  }
  return {
    locked: false,
    remainingSeconds: 0,
    attemptsLeft: Math.max(0, MAX_ATTEMPTS - nextAttempts),
  };
}

export function resetRateLimit(scope: 'admin' | 'customer'): void {
  try {
    localStorage.removeItem(`phx_rl_${scope}`);
  } catch {
    // ignore
  }
}

// ---- Security Audit Log ----

export interface SecurityAuditEntry {
  id: string;
  timestamp: string;
  severity: 'info' | 'warn' | 'critical';
  event: string;
  actor: string;
  details?: string;
}

const AUDIT_STORAGE_KEY = 'phx_security_audit';

export function getAuditLogs(): SecurityAuditEntry[] {
  const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(AUDIT_STORAGE_KEY) : null;
  const parsed = safeParseJson<SecurityAuditEntry[]>(raw, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function appendAuditLog(
  severity: SecurityAuditEntry['severity'],
  event: string,
  actor: string,
  details?: string
): void {
  const entry: SecurityAuditEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    severity,
    event: sanitizeText(event, 120),
    actor: sanitizeText(actor, 80),
    details: details ? sanitizeText(details, 200) : undefined,
  };
  const next = [entry, ...getAuditLogs()].slice(0, 60);
  try {
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export function clearAuditLogs(): void {
  try {
    localStorage.removeItem(AUDIT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

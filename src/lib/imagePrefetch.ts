import { sanitizeImageSrc } from './security';

export interface ResolvedImageDelivery {
  primarySrc: string;
  fallbackSrc: string | null;
  smSrc: string | null;
  responsiveSrcSet?: string;
}

const LOCAL_RASTER_RE = /\.(jpe?g|png)$/i;
const RESPONSIVE_DIR_RE = /^\.\/images\/(products|categories)\/(.+)\.webp$/i;
const MAX_CACHE_ENTRIES = 160;

const prefetchedUrls = new Set<string>();
const decodedUrls = new Set<string>();

function toAbsoluteUrl(url: string): string {
  if (!url || url.startsWith('data:')) return url;
  if (typeof window === 'undefined') return url;
  try {
    return new URL(url, window.location.href).href;
  } catch {
    return url;
  }
}

function addBounded(set: Set<string>, value: string): void {
  if (set.size >= MAX_CACHE_ENTRIES) {
    const oldest = set.values().next().value;
    if (oldest !== undefined) set.delete(oldest);
  }
  set.add(value);
}

/**
 * Converts local `/images/*.(jpg|jpeg|png)` catalog paths to native `.webp`
 * while preserving external HTTPS URLs and base64 raster data URIs.
 */
export function normalizeCatalogImagePath(src: string): string {
  if (!src) return src;
  const trimmed = src.trim();
  if (
    (trimmed.startsWith('/images/') || trimmed.startsWith('./images/')) &&
    !trimmed.includes('..') &&
    LOCAL_RASTER_RE.test(trimmed)
  ) {
    return trimmed.replace(LOCAL_RASTER_RE, '.webp');
  }
  return trimmed;
}

/**
 * Resolves any image source into a WebP-first delivery descriptor with:
 * - Relative `./images/...` paths (safe for GitHub Pages subpath hosting)
 * - Automatic 320w/600w responsive `srcSet` for products & categories
 * - Automatic `.jpg` fallback if WebP decoding ever fails on legacy clients
 */
export function resolveImageDelivery(src: string | undefined): ResolvedImageDelivery {
  const safe = sanitizeImageSrc(src, '');
  if (!safe) {
    return { primarySrc: '', fallbackSrc: null, smSrc: null };
  }

  // External HTTPS or uploaded data:image/* URIs pass straight through
  if (!safe.startsWith('/images/') && !safe.startsWith('./images/')) {
    return { primarySrc: safe, fallbackSrc: null, smSrc: null };
  }

  const relative = safe.startsWith('/images/') ? `./${safe.slice(1)}` : safe;

  let primarySrc = relative;
  let fallbackSrc: string | null = null;

  if (LOCAL_RASTER_RE.test(relative)) {
    primarySrc = relative.replace(LOCAL_RASTER_RE, '.webp');
    fallbackSrc = relative;
  } else if (/\.webp$/i.test(relative)) {
    fallbackSrc = relative.replace(/(-sm)?\.webp$/i, '.jpg');
  }

  let smSrc: string | null = null;
  let responsiveSrcSet: string | undefined;

  if (RESPONSIVE_DIR_RE.test(primarySrc) && !/-sm\.webp$/i.test(primarySrc)) {
    smSrc = primarySrc.replace(/\.webp$/i, '-sm.webp');
    responsiveSrcSet = `${smSrc} 320w, ${primarySrc} 600w`;
  }

  return { primarySrc, fallbackSrc, smSrc, responsiveSrcSet };
}

export function markImageDecoded(url: string): void {
  if (!url) return;
  addBounded(decodedUrls, toAbsoluteUrl(url));
}

export function isImageDecoded(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith('data:image/')) return true;
  return decodedUrls.has(toAbsoluteUrl(url));
}

/**
 * Silently warms the browser image cache for instant zero-flash navigation
 * (e.g. hovering a product card before opening Quick View or Product Detail,
 * or warming the next Hero / Promo banner slide).
 */
export function prefetchImage(
  src: string | undefined,
  variant: 'full' | 'sm' = 'full'
): void {
  if (typeof window === 'undefined' || !src) return;

  const { primarySrc, smSrc } = resolveImageDelivery(src);
  if (!primarySrc || primarySrc.startsWith('data:')) return;

  const targetUrl = variant === 'sm' && smSrc ? smSrc : primarySrc;
  const absKey = toAbsoluteUrl(targetUrl);

  if (decodedUrls.has(absKey) || prefetchedUrls.has(absKey)) return;
  addBounded(prefetchedUrls, absKey);

  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    markImageDecoded(img.currentSrc || targetUrl);
    markImageDecoded(targetUrl);
  };
  img.src = targetUrl;

  if (img.complete && img.naturalWidth > 0) {
    markImageDecoded(targetUrl);
  }
}

export function prefetchImages(
  srcs: (string | undefined)[],
  variant: 'full' | 'sm' = 'full'
): void {
  for (const src of srcs) {
    if (src) prefetchImage(src, variant);
  }
}

import { useState, useCallback, useMemo } from 'react';
import { ImageOff } from 'lucide-react';
import {
  resolveImageDelivery,
  isImageDecoded,
  markImageDecoded,
} from '../lib/imagePrefetch';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
}

const DEFAULT_SIZES = '(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 320px';

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-contain',
  containerClassName = 'w-full h-full',
  priority = false,
  width,
  height,
  sizes = DEFAULT_SIZES,
}: SmartImageProps) {
  const { primarySrc, fallbackSrc, smSrc, responsiveSrcSet } = useMemo(
    () => resolveImageDelivery(src),
    [src]
  );

  const [fallbackFor, setFallbackFor] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);

  const usingFallback = Boolean(fallbackSrc && fallbackFor === primarySrc);
  const activeSrc = usingFallback && fallbackSrc ? fallbackSrc : primarySrc;
  const activeSrcSet = usingFallback ? undefined : responsiveSrcSet;

  // Instant paint with zero shimmer flash when image was already decoded or prefetched
  const isCompactSlot = sizes === '80px' || sizes === '96px' || sizes === '220px';
  const isAlreadyDecoded =
    isImageDecoded(activeSrc) ||
    Boolean(activeSrcSet && smSrc && isCompactSlot && isImageDecoded(smSrc));

  const isLoaded = isAlreadyDecoded || loadedSrc === activeSrc;
  const isErrored = erroredSrc === activeSrc;

  // Synchronous callback ref catches browser memory/disk cache hits before first paint
  const handleImgRef = useCallback(
    (node: HTMLImageElement | null) => {
      if (node && activeSrc && node.complete && node.naturalWidth > 0) {
        if (node.currentSrc) markImageDecoded(node.currentSrc);
        if (!activeSrcSet) markImageDecoded(activeSrc);
        setLoadedSrc((prev) => (prev === activeSrc ? prev : activeSrc));
      }
    },
    [activeSrc, activeSrcSet]
  );

  if (isErrored || !activeSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 ${containerClassName}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 opacity-60" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${containerClassName}`}>
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 shimmer-bg animate-shimmer rounded-[inherit]"
        />
      )}
      <img
        ref={handleImgRef}
        src={activeSrc}
        srcSet={activeSrcSet}
        sizes={activeSrcSet ? sizes : undefined}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={(e) => {
          if (e.currentTarget.currentSrc) {
            markImageDecoded(e.currentTarget.currentSrc);
          }
          if (!activeSrcSet) {
            markImageDecoded(activeSrc);
          }
          setLoadedSrc(activeSrc);
        }}
        onError={() => {
          if (!usingFallback && fallbackSrc) {
            setFallbackFor(primarySrc);
          } else {
            setErroredSrc(activeSrc);
            setLoadedSrc(activeSrc);
          }
        }}
        className={`${className} ${
          isAlreadyDecoded
            ? 'opacity-100'
            : `transition-opacity duration-200 ${isLoaded ? 'opacity-100' : 'opacity-0'}`
        }`}
      />
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { ImageOff } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

function resolveAssetSrc(src: string): string {
  if (src.startsWith('/images/')) {
    return `./${src.slice(1)}`;
  }
  return src;
}

function getWebpVariant(resolvedSrc: string): string | null {
  if (
    (resolvedSrc.startsWith('./images/') || resolvedSrc.startsWith('/images/')) &&
    /\.(jpe?g|png)$/i.test(resolvedSrc)
  ) {
    return resolvedSrc.replace(/\.(jpe?g|png)$/i, '.webp');
  }
  return null;
}

export function SmartImage({
  src,
  alt,
  className = 'w-full h-full object-contain',
  containerClassName = 'w-full h-full',
  priority = false,
  width,
  height,
}: SmartImageProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const resolvedSrc = resolveAssetSrc(src);
  const webpSrc = getWebpVariant(resolvedSrc);

  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);

  const isLoaded = loadedSrc === resolvedSrc;
  const isErrored = erroredSrc === resolvedSrc;

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      queueMicrotask(() => setLoadedSrc(resolvedSrc));
    }
  }, [resolvedSrc]);

  if (isErrored) {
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
      <picture className="block w-full h-full">
        {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
        <img
          ref={imgRef}
          src={resolvedSrc}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoadedSrc(resolvedSrc)}
          onError={() => {
            setErroredSrc(resolvedSrc);
            setLoadedSrc(resolvedSrc);
          }}
          className={`${className} transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </picture>
    </div>
  );
}

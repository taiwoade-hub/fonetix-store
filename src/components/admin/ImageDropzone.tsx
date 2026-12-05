import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, Check, Image as ImageIcon, RefreshCw } from 'lucide-react';
import { SmartImage } from '../SmartImage';
import { toast } from 'sonner';
import type { ImagePreset } from './studioImages';

async function compressImageFile(file: File, maxDimension = 760): Promise<{ dataUrl: string; kb: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL('image/webp', 0.82);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        }
        const approxBytes = Math.round((dataUrl.length * 3) / 4);
        resolve({ dataUrl, kb: Math.max(1, Math.round(approxBytes / 1024)) });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface ImageDropzoneProps {
  label?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  presets: ImagePreset[];
  aspect?: 'square' | 'wide';
}

export function ImageDropzone({
  label = 'Product Image',
  value,
  onChange,
  presets,
  aspect = 'square',
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showGallery, setShowGallery] = useState(false);

  const ALLOWED_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!ALLOWED_MIME.has(file.type.toLowerCase())) {
      toast.error('Only PNG, JPG, and WebP raster images are allowed (SVG blocked for security)');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image is too large (max 10 MB)');
      return;
    }

    setIsProcessing(true);
    try {
      const { dataUrl, kb } = await compressImageFile(file, aspect === 'wide' ? 1080 : 720);
      onChange(dataUrl);
      toast.success(`Image ready & optimized (${kb} KB)`);
    } catch {
      toast.error('Failed to process image. Please try another file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  const isCustomUpload = value.startsWith('data:image/');

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-700">{label}</label>
        <button
          type="button"
          onClick={() => setShowGallery((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <ImageIcon className="w-3.5 h-3.5" />
          {showGallery ? 'Hide Studio Gallery' : 'Browse Studio Gallery'}
        </button>
      </div>

      {/* Drag & Drop + Tap Upload Zone */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`group relative rounded-2xl border-2 border-dashed p-3.5 sm:p-4 transition-all cursor-pointer select-none ${
          isDragging
            ? 'border-blue-600 bg-blue-50/80 ring-4 ring-blue-500/15'
            : 'border-slate-200 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/30'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Live Visual Thumbnail Preview */}
          <div
            className={`relative rounded-xl bg-white border border-slate-200/80 shadow-xs overflow-hidden shrink-0 ${
              aspect === 'wide' ? 'w-full sm:w-36 h-24' : 'w-24 h-24'
            }`}
          >
            {value ? (
              <SmartImage
                src={value}
                alt="Selected visual"
                priority
                containerClassName="w-full h-full"
                className={`w-full h-full ${
                  value.includes('/hero/') || aspect === 'wide'
                    ? 'object-cover'
                    : 'object-contain p-2'
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <ImageIcon className="w-8 h-8" />
              </div>
            )}
            {isCustomUpload && (
              <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-blue-600 text-white text-[9px] font-bold uppercase tracking-wide">
                Uploaded
              </span>
            )}
          </div>

          {/* Drop Instructions */}
          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="inline-flex items-center justify-center sm:justify-start gap-2 mb-1">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                  isDragging
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'
                }`}
              >
                {isProcessing ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <UploadCloud className="w-4 h-4" />
                )}
              </div>
              <p className="text-sm font-bold text-slate-900">
                {isProcessing
                  ? 'Optimizing image...'
                  : isDragging
                  ? 'Drop your image here'
                  : 'Drag & drop image or tap to upload'}
              </p>
            </div>
            <p className="text-xs text-slate-500">
              Auto-compressed to fast WebP · PNG, JPG, WebP supported
            </p>
            <div className="mt-2.5 flex items-center justify-center sm:justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 group-hover:border-blue-300 group-hover:text-blue-600 shadow-xs transition-colors">
                <UploadCloud className="w-3.5 h-3.5" /> Choose Photo
              </span>
              <span className="text-[11px] text-slate-400">or pick below</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Visual Thumbnail Strip (always 1-tap accessible, expandable to full gallery) */}
      <div>
        <div
          className={
            showGallery
              ? 'grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-52 overflow-y-auto p-1'
              : 'flex items-center gap-2 overflow-x-auto no-scrollbar py-1'
          }
        >
          {presets.map((preset) => {
            const selected = value === preset.url;
            return (
              <motion.button
                key={preset.url}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => onChange(preset.url)}
                title={preset.label}
                className={`relative rounded-xl border-2 bg-white overflow-hidden transition-all shrink-0 text-left ${
                  showGallery ? 'w-full' : 'w-16'
                } ${
                  selected
                    ? 'border-blue-600 ring-2 ring-blue-500/20 shadow-sm'
                    : 'border-slate-200/80 hover:border-blue-300'
                }`}
              >
                <div className="aspect-square bg-slate-50 p-1.5">
                  <SmartImage
                    src={preset.url}
                    alt={preset.label}
                    width={80}
                    height={80}
                    sizes="80px"
                    containerClassName="w-full h-full rounded-lg"
                    className={`w-full h-full ${
                      preset.url.includes('/hero/') ? 'object-cover rounded-md' : 'object-contain'
                    }`}
                  />
                </div>
                <p className="text-[10px] font-semibold text-slate-600 truncate px-1.5 py-1 bg-white border-t border-slate-100">
                  {preset.label}
                </p>
                {selected && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

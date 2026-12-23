import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../types';
import { SafeImage } from './SafeImage';

interface LightboxModalProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onSelectIndex,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onSelectIndex((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft')
        onSelectIndex((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length, onClose, onSelectIndex]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const current = items[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 text-white p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
    >
      <div
        className="flex items-center justify-between gap-4 max-w-[1300px] w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-xs text-zinc-400 font-mono tabular-nums">
          {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          <span className="mx-2">·</span>
          {current.location}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/20 text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        className="flex-1 flex items-center justify-center gap-4 my-6 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onSelectIndex((activeIndex - 1 + items.length) % items.length)}
          aria-label="Previous photo"
          className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/20 hover:bg-white/10 shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="max-h-[68vh] max-w-4xl flex items-center justify-center">
          <SafeImage
            src={current.imageUrl}
            alt={current.title}
            className="max-h-[68vh] w-auto rounded-xl object-contain"
            fallbackTitle={current.title}
          />
        </div>

        <button
          type="button"
          onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
          aria-label="Next photo"
          className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/20 hover:bg-white/10 shrink-0 cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div
        className="max-w-2xl mx-auto text-center space-y-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-medium tracking-tight">{current.title}</h3>
        <p className="text-sm text-zinc-300">{current.caption}</p>
        <p className="text-xs text-zinc-500 font-mono">
          {current.year} · {current.cameraNote}
        </p>
      </div>
    </div>
  );
}

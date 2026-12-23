import { useState } from 'react';
import type { GalleryItem } from '../types';
import { SafeImage } from '../components/SafeImage';
import { LightboxModal } from '../components/LightboxModal';

interface GalleryPageProps {
  items: GalleryItem[];
}

export function GalleryPage({ items }: GalleryPageProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14 space-y-12">
      <header className="space-y-4 max-w-2xl">
        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
          Photo Gallery · {items.length} Frames
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
          Moments from London, Dhaka, research notebooks &amp; talks.
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-zinc-400">
          Select any photograph to open the fullscreen viewer. Use arrow keys or Escape to
          navigate.
        </p>
      </header>

      <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group block w-full text-left break-inside-avoid rounded-2xl overflow-hidden bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors cursor-pointer"
          >
            <div className="overflow-hidden bg-zinc-200 dark:bg-zinc-900">
              <SafeImage
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                fallbackTitle={item.title}
              />
            </div>
            <div className="p-4 space-y-1">
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                {item.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                {item.caption}
              </p>
              <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-zinc-500 pt-1">
                {item.location} · {item.year} · {item.cameraNote}
              </p>
            </div>
          </button>
        ))}
      </div>

      <LightboxModal
        items={items}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onSelectIndex={setActiveIndex}
      />
    </div>
  );
}

import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { BlogPost } from '../types';

interface ArticleModalProps {
  post: BlogPost | null;
  onClose: () => void;
}

export function ArticleModal({ post, onClose }: ArticleModalProps) {
  useEffect(() => {
    if (!post) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      onClick={onClose}
    >
      <article
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white/95 dark:bg-[#111114]/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <span>{post.category}</span>
            <span aria-hidden="true">·</span>
            <span>{post.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{post.readTime}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-8 sm:px-10 sm:py-10 space-y-6">
          <h2
            id="article-modal-title"
            className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight leading-tight text-slate-950 dark:text-white text-balance"
          >
            {post.title}
          </h2>
          <p className="text-base leading-relaxed text-slate-600 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800 pb-6">
            {post.excerpt}
          </p>

          <div className="space-y-5 text-[15px] leading-[1.75] text-slate-800 dark:text-zinc-200">
            {post.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 p-5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800">
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400 mb-1.5">
              Key Takeaway
            </p>
            <p className="text-sm leading-relaxed text-slate-900 dark:text-zinc-100 font-medium">
              {post.keyTakeaway}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}

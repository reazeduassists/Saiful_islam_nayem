import { useMemo, useState } from 'react';
import type { BlogPost } from '../types';

interface JournalPageProps {
  posts: BlogPost[];
  onSelectPost: (post: BlogPost) => void;
}

export function JournalPage({ posts, onSelectPost }: JournalPageProps) {
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(posts.map((p) => p.category)))],
    [posts]
  );
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = useMemo(
    () =>
      activeCategory === 'All'
        ? posts
        : posts.filter((post) => post.category === activeCategory),
    [posts, activeCategory]
  );

  return (
    <div className="mx-auto max-w-[1000px] px-5 sm:px-8 py-14 space-y-10">
      <header className="space-y-4 max-w-2xl">
        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
          Blog &amp; Essays · {posts.length} Published Notes
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
          Writing on machine learning, mathematics &amp; student advising.
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-zinc-400">
          Field notes from building Edu Assists, lessons from eleven MSc data science
          projects at LSBU, and engineering reflections.
        </p>
      </header>

      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 w-fit">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              activeCategory === cat
                ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
        {filtered.map((post) => (
          <button
            key={post.id}
            type="button"
            onClick={() => onSelectPost(post)}
            className="group w-full text-left py-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline cursor-pointer"
          >
            <div className="md:col-span-3 text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400">
              {post.publishedAt}
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              {post.readTime}
            </div>
            <div className="md:col-span-7 space-y-2.5">
              <p className="text-xs text-slate-500 dark:text-zinc-400">{post.category}</p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-medium tracking-tight text-slate-950 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                {post.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                {post.excerpt}
              </p>
            </div>
            <div className="md:col-span-2 md:text-right text-sm font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap">
              Read →
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

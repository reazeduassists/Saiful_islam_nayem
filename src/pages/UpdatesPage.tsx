import { useMemo, useState } from 'react';
import type { UpdateItem } from '../types';

interface UpdatesPageProps {
  updates: UpdateItem[];
}

export function UpdatesPage({ updates }: UpdatesPageProps) {
  const areas = useMemo(
    () => ['All', ...Array.from(new Set(updates.map((u) => u.area)))],
    [updates]
  );
  const [filter, setFilter] = useState('All');

  const filtered = useMemo(
    () => (filter === 'All' ? updates : updates.filter((u) => u.area === filter)),
    [updates, filter]
  );

  return (
    <div className="mx-auto max-w-[920px] px-5 sm:px-8 py-14 space-y-10">
      <header className="space-y-4 max-w-2xl">
        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
          Present Updates · Living Log
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
          What I am currently building, researching &amp; sharing.
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-zinc-400">
          A running snapshot of current milestones across Edu Assists, applied data science
          research, community mentoring, and speaking.
        </p>
      </header>

      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 w-fit">
        {areas.map((area) => (
          <button
            key={area}
            type="button"
            onClick={() => setFilter(area)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              filter === area
                ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {area}
          </button>
        ))}
      </div>

      <ol className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
        {filtered.map((item) => (
          <li key={item.id} className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-3 space-y-1">
              <p className="text-sm font-mono tabular-nums font-medium text-slate-900 dark:text-zinc-100">
                {item.date}
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {item.area} · {item.location}
              </p>
            </div>
            <div className="md:col-span-9 space-y-2">
              <h2 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-300">
                {item.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../types';

interface ProjectsPageProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

const CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Edu Assists',
  'LSBU MSc',
  'BSc Mathematics',
  'NLP & AI',
  'Analytics',
];

export function ProjectsPage({ projects, onSelectProject }: ProjectsPageProps) {
  const [filter, setFilter] = useState<'All' | ProjectCategory>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      const matchCategory = filter === 'All' || project.category === filter;
      const matchQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.subtitle.toLowerCase().includes(q) ||
        project.indexLabel.toLowerCase().includes(q) ||
        project.stack.some((s) => s.toLowerCase().includes(q));
      return matchCategory && matchQuery;
    });
  }, [projects, filter, query]);

  return (
    <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14 space-y-10">
      <header className="space-y-4 max-w-2xl">
        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
          Project Archive · {projects.length} Documented Works
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
          Edu Assists, 11 LSBU MSc projects &amp; BSc Mathematics thesis.
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-zinc-400">
          Filter across machine learning, NLP, forecasting, big data engineering, and
          applied mathematics. Click any entry to open full methodology and outcome notes.
        </p>
      </header>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900">
          {CATEGORIES.map((category) => {
            const active = filter === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setFilter(category)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects or methods..."
            aria-label="Search projects"
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center space-y-2 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-2xl">
          <p className="text-base font-medium text-slate-900 dark:text-zinc-100">
            No projects matched your search
          </p>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Try clearing the keyword or switching back to All categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className="group text-left p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors flex flex-col justify-between gap-6 cursor-pointer"
            >
              <div className="space-y-3">
                <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                  {project.indexLabel} · {project.category} · {project.year}
                </p>
                <h2 className="text-lg font-semibold tracking-tight leading-snug text-slate-950 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  {project.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                  {project.subtitle}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
                <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                  {project.stack.slice(0, 4).join(' · ')}
                </p>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono tabular-nums text-slate-800 dark:text-zinc-200">
                    {project.metricValue}
                  </span>
                  <span className="font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap">
                    Details →
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

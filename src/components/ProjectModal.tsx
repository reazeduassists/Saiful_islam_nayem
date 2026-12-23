import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectItem } from '../types';
import { SafeImage } from './SafeImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white/95 dark:bg-[#111114]/95 backdrop-blur-sm border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 font-mono tabular-nums">
            <span>{project.indexLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span>{project.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-zinc-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {project.imageUrl && (
          <div className="w-full aspect-[16/8] overflow-hidden bg-zinc-100 dark:bg-zinc-900">
            <SafeImage
              src={project.imageUrl}
              alt={project.title}
              className="w-full h-full object-cover"
              fallbackTitle={project.title}
            />
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs text-slate-500 dark:text-zinc-400">{project.institution}</p>
            <h2
              id="project-modal-title"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance"
            >
              {project.title}
            </h2>
            <p className="text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
              {project.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-y border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mb-1">
                {project.metricLabel}
              </p>
              <p className="text-base font-medium font-mono tabular-nums text-slate-900 dark:text-zinc-100">
                {project.metricValue}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mb-1">Core Methods &amp; Stack</p>
              <p className="text-sm text-slate-800 dark:text-zinc-200">
                {project.stack.join(' · ')}
              </p>
            </div>
          </div>

          <div className="space-y-5 text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
            <div>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-1.5">
                Overview
              </h3>
              <p>{project.summary}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-1.5">
                Problem Framing
              </h3>
              <p>{project.problem}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-1.5">
                Methodology &amp; Engineering
              </h3>
              <p>{project.methodology}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white mb-1.5">
                Outcome &amp; Takeaways
              </h3>
              <p>{project.outcome}</p>
            </div>
          </div>

          {(project.externalUrl || project.repoUrl) && (
            <div className="pt-4 flex flex-wrap gap-4 border-t border-zinc-200 dark:border-zinc-800">
              {project.externalUrl && (
                <a
                  href={project.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-blue-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-blue-500 dark:hover:text-white text-sm font-medium transition-colors"
                >
                  Open Live Site
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-sm font-medium transition-colors"
                >
                  View Repository
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

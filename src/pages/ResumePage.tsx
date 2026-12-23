import { useState } from 'react';
import { ChevronDown, ChevronUp, Printer } from 'lucide-react';
import type { PortfolioProfile, ProjectItem, SkillGroup } from '../types';

interface ResumePageProps {
  profile: PortfolioProfile;
  projects: ProjectItem[];
}

export function ResumePage({ profile, projects }: ResumePageProps) {
  const [expandedExp, setExpandedExp] = useState<string>(profile.experience[0]?.id || '');
  const [activeDomain, setActiveDomain] = useState<'All' | SkillGroup['domain']>('All');

  const lsbuProjects = projects.filter((p) => p.indexLabel.startsWith('LSBU'));
  const visibleSkills =
    activeDomain === 'All'
      ? profile.skillGroups
      : profile.skillGroups.filter((g) => g.domain === activeDomain);

  return (
    <div className="mx-auto max-w-[1000px] px-5 sm:px-8 py-14 space-y-14">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-zinc-200 dark:border-zinc-800">
        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
            Interactive Curriculum Vitae
          </p>
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-slate-950 dark:text-white">
            {profile.name}
          </h1>
          <p className="text-base text-slate-600 dark:text-zinc-400">
            {profile.role} · {profile.locations} · {profile.email}
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white hover:bg-blue-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-blue-500 dark:hover:text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4" />
          Print / Save PDF
        </button>
      </header>

      {/* Experience Timeline */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
          Experience
        </h2>
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {profile.experience.map((exp) => {
            const isOpen = expandedExp === exp.id;
            return (
              <div key={exp.id} className="py-6">
                <button
                  type="button"
                  onClick={() => setExpandedExp(isOpen ? '' : exp.id)}
                  className="w-full text-left flex flex-col sm:flex-row sm:items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1">
                    <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
                      {exp.role}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-zinc-400">
                      {exp.organization} · {exp.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400 shrink-0">
                    <span>{exp.period}</span>
                    <span className="no-print">
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </div>
                </button>

                <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                  {exp.summary}
                </p>

                {isOpen && (
                  <div className="mt-4 space-y-3">
                    <ul className="space-y-2 text-sm text-slate-600 dark:text-zinc-400 list-disc pl-5">
                      {exp.highlights.map((bullet, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-slate-500 dark:text-zinc-500 pt-1">
                      Focus: {exp.tags.join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Education */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
          Education
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {profile.education.map((edu) => (
            <div
              key={edu.id}
              className="p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                  {edu.period} · {edu.location}
                </p>
                <h3 className="text-xl font-semibold text-slate-950 dark:text-white">
                  {edu.degree}
                </h3>
                <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                  {edu.institution}
                </p>
              </div>
              <p className="text-sm font-medium text-slate-800 dark:text-zinc-200">
                {edu.thesisTitle}
              </p>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-zinc-400 list-disc pl-5">
                {edu.highlights.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Filterable Competency Matrix */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Capabilities &amp; Tools
          </h2>
          <div className="no-print flex flex-wrap gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900">
            {(
              [
                'All',
                'Data Science & ML',
                'Full-Stack & Systems',
                'Mathematics & Research',
                'Product & Venture',
              ] as const
            ).map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => setActiveDomain(domain)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  activeDomain === domain
                    ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleSkills.map((group) => (
            <div
              key={group.id}
              className="p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-3"
            >
              <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                {group.domain}
              </h3>
              <p className="text-xs text-slate-500 dark:text-zinc-400">{group.focusNote}</p>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-zinc-200 pt-1">
                {group.skills.join(' · ')}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Complete Index of 11 LSBU Projects */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
          LSBU MSc Research Index ({lsbuProjects.length} Projects)
        </h2>
        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {lsbuProjects.map((proj) => (
            <div
              key={proj.id}
              className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2 text-sm items-baseline"
            >
              <span className="sm:col-span-2 font-mono tabular-nums text-xs text-slate-500 dark:text-zinc-400">
                {proj.indexLabel}
              </span>
              <span className="sm:col-span-7 font-medium text-slate-900 dark:text-zinc-100">
                {proj.title}
              </span>
              <span className="sm:col-span-3 sm:text-right text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                {proj.metricValue}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

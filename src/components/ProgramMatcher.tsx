import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  evaluateProgramMatches,
  type CareerTrack,
  type MatcherProfileInput,
} from '../lib/matchingEngine';

const TRACKS: CareerTrack[] = [
  'Data Science & ML',
  'Software Engineering',
  'Product & Business Analytics',
  'Quantitative Research',
];

export function ProgramMatcher() {
  const [input, setInput] = useState<MatcherProfileInput>({
    cgpa: 3.35,
    ielts: 6.5,
    budgetBand: 'balanced',
    track: 'Data Science & ML',
    mathStrength: 4,
  });

  const results = useMemo(() => evaluateProgramMatches(input).slice(0, 3), [input]);

  return (
    <section className="mx-auto max-w-[1200px] px-5 sm:px-8 py-20 border-t border-zinc-200 dark:border-zinc-800">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Edu Assists Methodology Preview
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
              Transparent program-fit scoring in action.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
              Explore the weighted scoring logic behind Edu Assists. Adjust academic
              readiness, English score, mathematical background, and target career path to
              inspect how rankings respond in real time.
            </p>
          </div>

          <div className="space-y-5 pt-2">
            <div>
              <div className="flex justify-between text-xs mb-2">
                <label
                  htmlFor="matcher-cgpa"
                  className="font-medium text-slate-700 dark:text-zinc-300"
                >
                  Academic CGPA (4.0 scale)
                </label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {input.cgpa.toFixed(2)}
                </span>
              </div>
              <input
                id="matcher-cgpa"
                type="range"
                min={2.2}
                max={4.0}
                step={0.05}
                value={input.cgpa}
                onChange={(e) => setInput((p) => ({ ...p, cgpa: Number(e.target.value) }))}
                className="w-full accent-blue-700 dark:accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <label
                  htmlFor="matcher-ielts"
                  className="font-medium text-slate-700 dark:text-zinc-300"
                >
                  English Proficiency (IELTS)
                </label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {input.ielts.toFixed(1)}
                </span>
              </div>
              <input
                id="matcher-ielts"
                type="range"
                min={5.5}
                max={8.5}
                step={0.5}
                value={input.ielts}
                onChange={(e) => setInput((p) => ({ ...p, ielts: Number(e.target.value) }))}
                className="w-full accent-blue-700 dark:accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-2">
                <label
                  htmlFor="matcher-math"
                  className="font-medium text-slate-700 dark:text-zinc-300"
                >
                  Quantitative &amp; Math Background
                </label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {input.mathStrength} / 5
                </span>
              </div>
              <input
                id="matcher-math"
                type="range"
                min={1}
                max={5}
                step={1}
                value={input.mathStrength}
                onChange={(e) =>
                  setInput((p) => ({ ...p, mathStrength: Number(e.target.value) }))
                }
                className="w-full accent-blue-700 dark:accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <p className="text-xs font-medium text-slate-700 dark:text-zinc-300 mb-2">
                Target Career Track
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TRACKS.map((track) => {
                  const active = input.track === track;
                  return (
                    <button
                      key={track}
                      type="button"
                      onClick={() => setInput((p) => ({ ...p, track }))}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'bg-zinc-100 text-slate-700 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {track}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-700 dark:text-zinc-300 mb-2">
                Tuition Comfort Band
              </p>
              <div className="inline-flex p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 gap-1">
                {(
                  [
                    ['focused', 'Focused'],
                    ['balanced', 'Balanced'],
                    ['flexible', 'Flexible'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, budgetBand: value }))}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      input.budgetBand === value
                        ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {results.map((item, idx) => (
            <div
              key={item.id}
              className="p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-4 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400 mb-1">
                    0{idx + 1}. Recommended Pathway
                  </p>
                  <h3 className="text-lg font-semibold text-slate-950 dark:text-white">
                    {item.program}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                    {item.focus}
                  </p>
                </div>
                <div className="sm:text-right shrink-0">
                  <span className="text-2xl font-semibold font-mono tabular-nums text-blue-700 dark:text-blue-400">
                    {item.score}%
                  </span>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Weighted Fit
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                {item.rationale}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-slate-500 dark:text-zinc-400 block">Academic</span>
                  <span className="text-slate-900 dark:text-zinc-100">
                    {item.breakdown.academic}/30
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-zinc-400 block">English</span>
                  <span className="text-slate-900 dark:text-zinc-100">
                    {item.breakdown.language}/20
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-zinc-400 block">Alignment</span>
                  <span className="text-slate-900 dark:text-zinc-100">
                    {item.breakdown.alignment}/35
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 dark:text-zinc-400 block">Tuition Fit</span>
                  <span className="text-slate-900 dark:text-zinc-100">
                    {item.breakdown.budget}/15
                  </span>
                </div>
              </div>
            </div>
          ))}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-zinc-400">
            <span>Deterministic client-side model illustrating Edu Assists criteria weights.</span>
            <a
              href="https://eduassists.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Explore Edu Assists
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import type { BlogPost, PortfolioPayload, ProjectItem } from '../types';
import type { RoutePath } from '../components/Navbar';
import { SafeImage } from '../components/SafeImage';
import { ProgramMatcher } from '../components/ProgramMatcher';

interface HomePageProps {
  data: PortfolioPayload;
  onNavigate: (path: RoutePath) => void;
  onSelectProject: (project: ProjectItem) => void;
  onSelectPost: (post: BlogPost) => void;
}

export function HomePage({
  data,
  onNavigate,
  onSelectProject,
  onSelectPost,
}: HomePageProps) {
  const { profile, projects, posts, updates, gallery } = data;
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const recentPosts = posts.slice(0, 3);
  const latestUpdate = updates[0];

  return (
    <div>
      {/* Split-Screen Editorial Hero */}
      <section className="mx-auto max-w-[1200px] px-5 sm:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-8 py-2">
            <div className="space-y-6">
              <p className="text-sm text-slate-600 dark:text-zinc-400">
                {profile.role} · {profile.locations}
              </p>

              <h1
                className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight leading-[1.08] text-slate-950 dark:text-white text-balance"
              >
                {profile.headline}
              </h1>

              <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-zinc-300 max-w-2xl">
                {profile.bio}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('/projects')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white hover:bg-blue-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-blue-500 dark:hover:text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Explore All 13 Projects
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/resume')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  Interactive Resume
                </button>
                <a
                  href={profile.companyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
                >
                  eduassists.com
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {latestUpdate && (
              <button
                type="button"
                onClick={() => onNavigate('/updates')}
                className="group text-left pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
              >
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-500 dark:text-zinc-400">
                    Present Update · {latestUpdate.date} · {latestUpdate.area}
                  </p>
                  <p className="text-sm font-medium text-slate-900 dark:text-zinc-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                    {latestUpdate.title}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 group-hover:text-slate-950 dark:group-hover:text-white whitespace-nowrap shrink-0">
                  Read log →
                </span>
              </button>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="w-full h-full min-h-[380px] sm:min-h-[460px] rounded-2xl overflow-hidden bg-zinc-200 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80">
              <SafeImage
                src={profile.portraitUrl}
                alt="Portrait of Saiful Islam Nayem in London"
                className="w-full h-full object-cover object-top"
                fallbackTitle="Saiful Islam Nayem"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Proof Strip */}
        <div className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {profile.stats.map((stat) => (
            <div key={stat.label} className="space-y-1.5">
              <p className="text-3xl font-semibold font-mono tabular-nums text-slate-950 dark:text-white">
                {stat.value}
              </p>
              <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                {stat.label}
              </p>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
                {stat.context}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Subtle Editorial Marquee Divider */}
      <div className="border-y border-zinc-200 dark:border-zinc-800 py-4 overflow-hidden bg-white dark:bg-[#0D0D10]">
        <div className="marquee-track text-sm text-slate-500 dark:text-zinc-400 font-editorial tracking-wide">
          {Array.from({ length: 2 }).map((_, loopIdx) => (
            <div key={loopIdx} className="flex items-center gap-8 pr-8 whitespace-nowrap">
              <span>Edu Assists</span>
              <span aria-hidden="true">·</span>
              <span>MSc Advanced Data Science (LSBU)</span>
              <span aria-hidden="true">·</span>
              <span>11 Individual Research Projects</span>
              <span aria-hidden="true">·</span>
              <span>BSc CSE Mathematics Thesis</span>
              <span aria-hidden="true">·</span>
              <span>Applied Machine Learning</span>
              <span aria-hidden="true">·</span>
              <span>Student Advising Systems</span>
              <span aria-hidden="true">·</span>
              <span>London &amp; Dhaka</span>
              <span aria-hidden="true">·</span>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Work Bento Grid */}
      <section className="mx-auto max-w-[1200px] px-5 sm:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Selected Archive
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 dark:text-white text-balance">
              Venture work, MSc data science, and mathematical research.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/projects')}
            className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View all {projects.length} projects →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {featuredProjects.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onSelectProject(project)}
              className={`group text-left rounded-2xl overflow-hidden bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors cursor-pointer flex flex-col ${
                idx === 0 ? 'md:col-span-2 md:grid md:grid-cols-12' : ''
              }`}
            >
              {project.imageUrl && (
                <div
                  className={`overflow-hidden bg-zinc-100 dark:bg-zinc-900 ${
                    idx === 0 ? 'md:col-span-7 aspect-[16/10] md:aspect-auto md:h-full' : 'aspect-[16/9]'
                  }`}
                >
                  <SafeImage
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    fallbackTitle={project.title}
                  />
                </div>
              )}

              <div
                className={`p-6 sm:p-8 flex flex-col justify-between gap-6 ${
                  idx === 0 ? 'md:col-span-5' : 'flex-1'
                }`}
              >
                <div className="space-y-3">
                  <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                    {project.indexLabel} · {project.category} · {project.year}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-950 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                    {project.subtitle}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80 flex items-center justify-between gap-4 text-xs">
                  <span className="font-mono tabular-nums text-slate-700 dark:text-zinc-300">
                    {project.metricValue}
                  </span>
                  <span className="font-medium text-slate-900 dark:text-zinc-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 whitespace-nowrap">
                    Read case study →
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Edu Assists Methodology Showcase */}
      <ProgramMatcher />

      {/* Selected Journal Essays */}
      <section className="mx-auto max-w-[1200px] px-5 sm:px-8 py-20 border-t border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Journal &amp; Notes
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Recent writing
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/journal')}
            className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
          >
            All {posts.length} essays →
          </button>
        </div>

        <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {recentPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onSelectPost(post)}
              className="group w-full text-left py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline cursor-pointer"
            >
              <div className="md:col-span-3 text-xs font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                {post.publishedAt} · {post.readTime}
              </div>
              <div className="md:col-span-7 space-y-2">
                <h3 className="font-editorial text-xl sm:text-2xl font-medium text-slate-950 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  {post.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
                  {post.excerpt}
                </p>
              </div>
              <div className="md:col-span-2 md:text-right text-xs font-medium text-slate-500 dark:text-zinc-400 group-hover:text-slate-950 dark:group-hover:text-white">
                {post.category} →
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Visual Gallery Preview + Full Project Download Band */}
      <section className="mx-auto max-w-[1200px] px-5 sm:px-8 pt-6 space-y-16">
        <div className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Photo Gallery
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/gallery')}
              className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Open full gallery →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {gallery.slice(1, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate('/gallery')}
                className="group text-left space-y-2.5 cursor-pointer"
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-zinc-200 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="text-xs text-slate-600 dark:text-zinc-400">
                  <span className="font-medium text-slate-900 dark:text-zinc-100">
                    {item.title}
                  </span>
                  <span className="mx-1.5" aria-hidden="true">
                    ·
                  </span>
                  <span>{item.location}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Download Full Project ZIP Callout */}
        <div className="p-8 sm:p-10 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Complete Source Archive
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Download the full project as a ZIP file.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
              Exports the entire React, Express, TypeScript, Tailwind, asset library, and
              external MongoDB/Better Auth guide ready to run locally with{' '}
              <code className="font-mono text-xs bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded">
                npm install &amp;&amp; npm run dev
              </code>
              .
            </p>
          </div>
          <a
            href="/api/export-zip"
            download="saiful-islam-nayem-portfolio.zip"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-700 text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            Download Full Project (.zip)
          </a>
        </div>
      </section>
    </div>
  );
}

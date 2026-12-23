import { ArrowUpRight, Download, Lock, Moon, Sun } from 'lucide-react';
import type { RoutePath } from './Navbar';

interface FooterProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (path: RoutePath) => void;
  companyUrl: string;
}

export function Footer({ theme, onToggleTheme, onNavigate, companyUrl }: FooterProps) {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-24 bg-white dark:bg-[#0D0D10]">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-zinc-200/80 dark:border-zinc-800/80">
          <div className="md:col-span-5 space-y-3">
            <h3 className="text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Saiful Islam Nayem
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-zinc-400 max-w-sm">
              Founder of Edu Assists, MSc in Advanced Data Science (LSBU), and BSc in
              Computer Science &amp; Engineering (NU Bangladesh). Operating between London
              and Dhaka.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-sm">
              <a
                href={companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Visit eduassists.com
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href="/api/export-zip"
                download="saiful-islam-nayem-portfolio.zip"
                className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                Download Project (.zip)
              </a>
            </div>
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-6 text-sm">
            <div className="space-y-2.5">
              <p className="font-medium text-slate-900 dark:text-zinc-100">Explore</p>
              <ul className="space-y-2 text-slate-600 dark:text-zinc-400">
                {(
                  [
                    ['Projects', '/projects'],
                    ['Interactive Resume', '/resume'],
                    ['Journal', '/journal'],
                    ['Photo Gallery', '/gallery'],
                  ] as [string, RoutePath][]
                ).map(([label, path]) => (
                  <li key={path}>
                    <button
                      type="button"
                      onClick={() => onNavigate(path)}
                      className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-medium text-slate-900 dark:text-zinc-100">Connect</p>
              <ul className="space-y-2 text-slate-600 dark:text-zinc-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/updates')}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Present Updates
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    className="hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Contact &amp; Inquiries
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('/admin')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Admin Studio
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col md:items-end justify-between gap-4">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-sm font-medium text-slate-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-4 h-4" />
                  Dark Theme
                </>
              ) : (
                <>
                  <Sun className="w-4 h-4" />
                  Light Theme
                </>
              )}
            </button>
            <p className="text-xs text-slate-500 dark:text-zinc-500">
              London, UK · Dhaka, Bangladesh
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-zinc-500">
          <p>© {new Date().getFullYear()} Saiful Islam Nayem. All rights reserved.</p>
          <p>Built with React, Express, Tailwind CSS, and Node.js</p>
        </div>
      </div>
    </footer>
  );
}

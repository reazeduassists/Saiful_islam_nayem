/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { api } from './lib/api';
import type { BlogPost, PortfolioPayload, ProjectItem } from './types';
import { Navbar, type RoutePath } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { ArticleModal } from './components/ArticleModal';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ResumePage } from './pages/ResumePage';
import { JournalPage } from './pages/JournalPage';
import { GalleryPage } from './pages/GalleryPage';
import { UpdatesPage } from './pages/UpdatesPage';
import { ContactPage } from './pages/ContactPage';
import { AdminPage } from './pages/AdminPage';

const KNOWN_ROUTES = new Set<string>([
  '/',
  '/projects',
  '/resume',
  '/journal',
  '/gallery',
  '/updates',
  '/contact',
  '/admin',
]);

function normalizePath(raw: string): RoutePath {
  const cleaned = raw.replace(/\/+$/, '') || '/';
  return (KNOWN_ROUTES.has(cleaned) ? cleaned : '/') as RoutePath;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<RoutePath>(() =>
    normalizePath(window.location.pathname)
  );
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage access issues
    }
    return 'light';
  });

  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const loadPortfolio = useCallback(async () => {
    try {
      const payload = await api.getPortfolio();
      setData(payload);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load portfolio content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPortfolio();
  }, [loadPortfolio]);

  useEffect(() => {
    const onPopState = () => setCurrentPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: RoutePath) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] dark:bg-[#09090B] text-slate-600 dark:text-zinc-400 text-sm">
        Loading portfolio…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-5 bg-[#FAFAFA] dark:bg-[#09090B] text-center">
        <p className="text-base font-medium text-slate-900 dark:text-zinc-100">
          Could not load website content
        </p>
        <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md">{error}</p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            void loadPortfolio();
          }}
          className="px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-sm font-medium cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 transition-colors">
      <Navbar currentPath={currentPath} onNavigate={navigate} />

      <main className="flex-1">
        {currentPath === '/' && (
          <HomePage
            data={data}
            onNavigate={navigate}
            onSelectProject={setSelectedProject}
            onSelectPost={setSelectedPost}
          />
        )}
        {currentPath === '/projects' && (
          <ProjectsPage
            projects={data.projects}
            onSelectProject={setSelectedProject}
          />
        )}
        {currentPath === '/resume' && (
          <ResumePage profile={data.profile} projects={data.projects} />
        )}
        {currentPath === '/journal' && (
          <JournalPage posts={data.posts} onSelectPost={setSelectedPost} />
        )}
        {currentPath === '/gallery' && <GalleryPage items={data.gallery} />}
        {currentPath === '/updates' && <UpdatesPage updates={data.updates} />}
        {currentPath === '/contact' && <ContactPage profile={data.profile} />}
        {currentPath === '/admin' && (
          <AdminPage
            data={data}
            token={adminToken}
            onTokenChange={setAdminToken}
            onRefreshPortfolio={loadPortfolio}
          />
        )}
      </main>

      <Footer
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onNavigate={navigate}
        companyUrl={data.profile.companyUrl}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <ArticleModal post={selectedPost} onClose={() => setSelectedPost(null)} />
    </div>
  );
}

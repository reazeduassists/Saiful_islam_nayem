import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Download, LogOut, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type {
  InquiryItem,
  PortfolioPayload,
  ProjectCategory,
  UpdateItem,
} from '../types';

interface AdminPageProps {
  data: PortfolioPayload;
  token: string | null;
  onTokenChange: (token: string | null) => void;
  onRefreshPortfolio: () => Promise<void>;
}

type AdminTab = 'inbox' | 'projects' | 'journal' | 'updates' | 'gallery';

export function AdminPage({
  data,
  token,
  onTokenChange,
  onRefreshPortfolio,
}: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    source: 'env' | 'claimed' | 'unclaimed';
    smtpConfigured: boolean;
  } | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>('inbox');
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [feedback, setFeedback] = useState('');
  const [actionError, setActionError] = useState('');

  // Project form
  const [projTitle, setProjTitle] = useState('');
  const [projIndex, setProjIndex] = useState('LSBU 12');
  const [projSubtitle, setProjSubtitle] = useState('');
  const [projCategory, setProjCategory] = useState<ProjectCategory>('LSBU MSc');
  const [projYear, setProjYear] = useState('2026');
  const [projStack, setProjStack] = useState('Python, Scikit-Learn');
  const [projSummary, setProjSummary] = useState('');

  // Post form
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('Data Science');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postBody, setPostBody] = useState('');
  const [postTakeaway, setPostTakeaway] = useState('');

  // Update form
  const [updTitle, setUpdTitle] = useState('');
  const [updArea, setUpdArea] = useState<UpdateItem['area']>('Edu Assists');
  const [updLocation, setUpdLocation] = useState('London, UK');
  const [updDetail, setUpdDetail] = useState('');

  // Gallery form
  const [galTitle, setGalTitle] = useState('');
  const [galLocation, setGalLocation] = useState('London, UK');
  const [galImageUrl, setGalImageUrl] = useState('');
  const [galCaption, setGalCaption] = useState('');

  useEffect(() => {
    void api
      .getAuthStatus()
      .then(setAuthStatus)
      .catch(() => setAuthError('Unable to reach authentication status endpoint.'));
  }, []);

  const loadInquiries = useCallback(async () => {
    if (!token) return;
    try {
      const list = await api.getInquiries(token);
      setInquiries(list);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to load inquiries.');
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      void loadInquiries();
    }
  }, [token, loadInquiries]);

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (password.length < 8) {
      setAuthError('Choose a password with at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await api.setupAdmin(password);
      onTokenChange(res.token);
      setPassword('');
      setConfirmPassword('');
      setAuthStatus((prev) =>
        prev ? { ...prev, configured: true, source: 'claimed' } : prev
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await api.loginAdmin(password);
      onTokenChange(res.token);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await api.logoutAdmin(token).catch(() => undefined);
    onTokenChange(null);
    setInquiries([]);
  };

  const flash = (msg: string) => {
    setActionError('');
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleAddProject = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await api.createProject(
        {
          indexLabel: projIndex,
          title: projTitle,
          subtitle: projSubtitle,
          category: projCategory,
          year: projYear,
          institution:
            projCategory === 'Edu Assists'
              ? 'Edu Assists'
              : projCategory === 'BSc Mathematics'
                ? 'National University, Bangladesh'
                : 'London South Bank University',
          featured: false,
          summary: projSummary,
          problem: projSummary,
          methodology: 'Applied quantitative modeling and reproducible evaluation.',
          outcome: 'Published to live portfolio archive.',
          stack: projStack
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          metricLabel: 'Category',
          metricValue: projCategory,
        },
        token
      );
      setProjTitle('');
      setProjSubtitle('');
      setProjSummary('');
      await onRefreshPortfolio();
      flash('Project published to showcase.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not add project.');
    }
  };

  const handleAddPost = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const paragraphs = postBody
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean);
      const monthYear = new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
      await api.createPost(
        {
          title: postTitle,
          category: postCategory,
          excerpt: postExcerpt,
          publishedAt: monthYear,
          readTime: `${Math.max(2, Math.ceil(postBody.split(' ').length / 180))} min read`,
          featured: false,
          paragraphs: paragraphs.length > 0 ? paragraphs : [postExcerpt],
          keyTakeaway: postTakeaway || postExcerpt,
        },
        token
      );
      setPostTitle('');
      setPostExcerpt('');
      setPostBody('');
      setPostTakeaway('');
      await onRefreshPortfolio();
      flash('Essay published to journal.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not publish essay.');
    }
  };

  const handleAddUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      const monthYear = new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });
      await api.createUpdate(
        {
          date: monthYear,
          title: updTitle,
          area: updArea,
          location: updLocation,
          detail: updDetail,
        },
        token
      );
      setUpdTitle('');
      setUpdDetail('');
      await onRefreshPortfolio();
      flash('Present update added.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not post update.');
    }
  };

  const handleAddGallery = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      await api.createGalleryItem(
        {
          title: galTitle,
          location: galLocation,
          year: String(new Date().getFullYear()),
          cameraNote: 'Added via Admin Studio',
          imageUrl: galImageUrl,
          caption: galCaption,
          aspect: 'landscape',
        },
        token
      );
      setGalTitle('');
      setGalImageUrl('');
      setGalCaption('');
      await onRefreshPortfolio();
      flash('Gallery photo added.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not add gallery item.');
    }
  };

  if (!token) {
    const isUnclaimed = authStatus?.source === 'unclaimed';

    return (
      <div className="mx-auto max-w-md px-5 py-20">
        <div className="p-8 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Admin Studio
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              {isUnclaimed ? 'Set up your admin password' : 'Sign in to manage content'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              {isUnclaimed
                ? 'First-run setup: create an admin password to protect your CMS and contact inbox. It is hashed securely on the server.'
                : 'Enter your admin password to manage projects, journal essays, updates, gallery photos, and inquiries.'}
            </p>
          </div>

          <form onSubmit={isUnclaimed ? handleSetup : handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-pw"
                className="text-xs font-medium text-slate-700 dark:text-zinc-300"
              >
                {isUnclaimed ? 'New Admin Password' : 'Admin Password'}
              </label>
              <input
                id="admin-pw"
                type="password"
                required
                minLength={isUnclaimed ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {isUnclaimed && (
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-pw-confirm"
                  className="text-xs font-medium text-slate-700 dark:text-zinc-300"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-pw-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            {authError && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-2.5 rounded-lg bg-slate-900 text-white hover:bg-blue-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-blue-500 dark:hover:text-white text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
            >
              {authLoading
                ? 'Please wait...'
                : isUnclaimed
                  ? 'Save Admin Password & Enter'
                  : 'Sign In'}
            </button>
          </form>

          {authStatus && (
            <p className="text-xs text-slate-500 dark:text-zinc-500 border-t border-zinc-200 dark:border-zinc-800 pt-4">
              Email notifications:{' '}
              {authStatus.smtpConfigured
                ? 'SMTP configured'
                : 'Inbox-only until SMTP variables are added in .env'}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 sm:px-8 py-12 space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Admin Studio · Authenticated Session
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
            Manage site content
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/api/export-zip"
            download="saiful-islam-nayem-portfolio.zip"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium text-slate-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export .zip
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 w-fit">
        {(
          [
            ['inbox', `Inbox (${inquiries.length})`],
            ['projects', `Projects (${data.projects.length})`],
            ['journal', `Journal (${data.posts.length})`],
            ['updates', `Updates (${data.updates.length})`],
            ['gallery', `Gallery (${data.gallery.length})`],
          ] as [AdminTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              tab === id
                ? 'bg-white dark:bg-zinc-800 text-slate-950 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {feedback && (
        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">{feedback}</p>
      )}
      {actionError && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {actionError}
        </p>
      )}

      {/* INBOX TAB */}
      {tab === 'inbox' && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="p-10 text-center rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 text-sm text-slate-500 dark:text-zinc-400">
              No contact inquiries received yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                      {inq.name} · {inq.topic}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
                      {inq.email}
                      {inq.organization ? ` · ${inq.organization}` : ''} ·{' '}
                      {new Date(inq.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500 dark:text-zinc-400">
                      Status: {inq.status}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.updateInquiryStatus(
                          inq.id,
                          inq.status === 'read' ? 'archived' : 'read',
                          token
                        );
                        await loadInquiries();
                      }}
                      className="px-2.5 py-1 rounded-md border border-zinc-300 dark:border-zinc-700 cursor-pointer"
                    >
                      {inq.status === 'read' ? 'Archive' : 'Mark Read'}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete inquiry"
                      onClick={async () => {
                        await api.deleteInquiry(inq.id, token);
                        await loadInquiries();
                      }}
                      className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-zinc-300 whitespace-pre-wrap">
                  {inq.message}
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-500">
                  Email alert:{' '}
                  {inq.emailNotification === 'sent'
                    ? 'Sent via SMTP'
                    : inq.emailNotification === 'queued_no_smtp'
                      ? 'Stored only (no SMTP configured)'
                      : 'Failed SMTP send'}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* PROJECTS TAB */}
      {tab === 'projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleAddProject}
            className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-4 h-fit"
          >
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">
              Add Project
            </h2>
            <input
              required
              placeholder="Label (e.g. LSBU 12)"
              value={projIndex}
              onChange={(e) => setProjIndex(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <input
              required
              placeholder="Project title"
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <input
              required
              placeholder="Short subtitle"
              value={projSubtitle}
              onChange={(e) => setProjSubtitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={projCategory}
                onChange={(e) => setProjCategory(e.target.value as ProjectCategory)}
                className="px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
              >
                <option value="LSBU MSc">LSBU MSc</option>
                <option value="Edu Assists">Edu Assists</option>
                <option value="BSc Mathematics">BSc Mathematics</option>
                <option value="NLP & AI">NLP &amp; AI</option>
                <option value="Analytics">Analytics</option>
              </select>
              <input
                required
                placeholder="Year"
                value={projYear}
                onChange={(e) => setProjYear(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
              />
            </div>
            <input
              required
              placeholder="Stack (comma-separated)"
              value={projStack}
              onChange={(e) => setProjStack(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <textarea
              required
              rows={3}
              placeholder="Summary"
              value={projSummary}
              onChange={(e) => setProjSummary(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Publish Project
            </button>
          </form>

          <div className="lg:col-span-7 divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
            {data.projects.map((p) => (
              <div key={p.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    {p.indexLabel} · {p.category} · {p.year}
                  </p>
                  <p className="text-sm font-medium text-slate-950 dark:text-white">
                    {p.title}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${p.title}`}
                  onClick={async () => {
                    await api.deleteProject(p.id, token);
                    await onRefreshPortfolio();
                    flash('Project removed.');
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* JOURNAL TAB */}
      {tab === 'journal' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleAddPost}
            className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-4 h-fit"
          >
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">
              Publish Essay
            </h2>
            <input
              required
              placeholder="Essay title"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <input
              required
              placeholder="Category"
              value={postCategory}
              onChange={(e) => setPostCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <input
              required
              placeholder="Short excerpt"
              value={postExcerpt}
              onChange={(e) => setPostExcerpt(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <textarea
              required
              rows={4}
              placeholder="Body paragraphs (separate with blank lines)"
              value={postBody}
              onChange={(e) => setPostBody(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <input
              placeholder="Key takeaway"
              value={postTakeaway}
              onChange={(e) => setPostTakeaway(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Publish Essay
            </button>
          </form>

          <div className="lg:col-span-7 divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
            {data.posts.map((post) => (
              <div key={post.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    {post.category} · {post.publishedAt}
                  </p>
                  <p className="text-sm font-medium text-slate-950 dark:text-white">
                    {post.title}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${post.title}`}
                  onClick={async () => {
                    await api.deletePost(post.id, token);
                    await onRefreshPortfolio();
                    flash('Essay deleted.');
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* UPDATES TAB */}
      {tab === 'updates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleAddUpdate}
            className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-4 h-fit"
          >
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">
              Post Present Update
            </h2>
            <input
              required
              placeholder="Headline"
              value={updTitle}
              onChange={(e) => setUpdTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={updArea}
                onChange={(e) => setUpdArea(e.target.value as UpdateItem['area'])}
                className="px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
              >
                <option value="Edu Assists">Edu Assists</option>
                <option value="Research">Research</option>
                <option value="Speaking">Speaking</option>
                <option value="Community">Community</option>
                <option value="Personal">Personal</option>
              </select>
              <input
                required
                placeholder="Location"
                value={updLocation}
                onChange={(e) => setUpdLocation(e.target.value)}
                className="px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder="Details"
              value={updDetail}
              onChange={(e) => setUpdDetail(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Post Update
            </button>
          </form>

          <div className="lg:col-span-7 divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
            {data.updates.map((upd) => (
              <div key={upd.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    {upd.date} · {upd.area}
                  </p>
                  <p className="text-sm font-medium text-slate-950 dark:text-white">
                    {upd.title}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${upd.title}`}
                  onClick={async () => {
                    await api.deleteUpdate(upd.id, token);
                    await onRefreshPortfolio();
                    flash('Update removed.');
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GALLERY TAB */}
      {tab === 'gallery' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleAddGallery}
            className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 space-y-4 h-fit"
          >
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">
              Add Gallery Photo
            </h2>
            <input
              required
              placeholder="Title"
              value={galTitle}
              onChange={(e) => setGalTitle(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <input
              required
              placeholder="Location"
              value={galLocation}
              onChange={(e) => setGalLocation(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <input
              required
              placeholder="Image URL (https://... or /src/assets/...)"
              value={galImageUrl}
              onChange={(e) => setGalImageUrl(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <textarea
              required
              rows={2}
              placeholder="Caption"
              value={galCaption}
              onChange={(e) => setGalCaption(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-[#09090B]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-950 text-xs font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Photo
            </button>
          </form>

          <div className="lg:col-span-7 divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
            {data.gallery.map((item) => (
              <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    {item.location} · {item.year}
                  </p>
                  <p className="text-sm font-medium text-slate-950 dark:text-white">
                    {item.title}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Delete ${item.title}`}
                  onClick={async () => {
                    await api.deleteGalleryItem(item.id, token);
                    await onRefreshPortfolio();
                    flash('Photo removed.');
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

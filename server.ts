import { ZipArchive, type ArchiverError } from 'archiver';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { isSmtpConfigured, sendContactNotification } from './server/mailer';
import {
  readAdminAuth,
  readInquiries,
  readPortfolio,
  writeAdminAuth,
  writeInquiries,
  writePortfolio,
} from './server/store';
import type {
  BlogPost,
  GalleryItem,
  InquiryItem,
  ProjectItem,
  UpdateItem,
} from './src/types';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const SESSION_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

// ---------- Security & Validation Helpers ----------

function isSafeUrl(raw: string | undefined): boolean {
  if (!raw || raw.trim() === '') return true;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const safeOptionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .refine((v) => isSafeUrl(v), { message: 'Only http(s) or relative URLs are allowed.' });

const projectSchema = z.object({
  indexLabel: z.string().trim().min(1).max(40),
  title: z.string().trim().min(2).max(160),
  subtitle: z.string().trim().min(2).max(260),
  category: z.enum(['Edu Assists', 'LSBU MSc', 'BSc Mathematics', 'NLP & AI', 'Analytics']),
  year: z.string().trim().min(4).max(20),
  institution: z.string().trim().min(2).max(120),
  featured: z.boolean().default(false),
  summary: z.string().trim().min(5).max(800),
  problem: z.string().trim().min(5).max(800),
  methodology: z.string().trim().min(5).max(1200),
  outcome: z.string().trim().min(5).max(800),
  stack: z.array(z.string().trim().min(1).max(40)).min(1).max(16),
  metricLabel: z.string().trim().min(1).max(60),
  metricValue: z.string().trim().min(1).max(60),
  externalUrl: safeOptionalUrl,
  repoUrl: safeOptionalUrl,
  imageUrl: safeOptionalUrl,
});

const postSchema = z.object({
  title: z.string().trim().min(3).max(180),
  excerpt: z.string().trim().min(10).max(400),
  category: z.string().trim().min(2).max(50),
  publishedAt: z.string().trim().min(2).max(40),
  readTime: z.string().trim().min(2).max(30),
  featured: z.boolean().default(false),
  paragraphs: z.array(z.string().trim().min(1).max(3000)).min(1).max(24),
  keyTakeaway: z.string().trim().min(3).max(400),
});

const updateSchema = z.object({
  date: z.string().trim().min(2).max(40),
  title: z.string().trim().min(2).max(160),
  area: z.enum(['Edu Assists', 'Research', 'Speaking', 'Personal', 'Community']),
  detail: z.string().trim().min(5).max(800),
  location: z.string().trim().min(2).max(80),
});

const gallerySchema = z.object({
  title: z.string().trim().min(2).max(120),
  caption: z.string().trim().min(2).max(360),
  location: z.string().trim().min(2).max(80),
  year: z.string().trim().min(4).max(20),
  cameraNote: z.string().trim().min(2).max(80),
  imageUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((v) => isSafeUrl(v), { message: 'Only http(s) or relative image paths are allowed.' }),
  aspect: z.enum(['portrait', 'landscape', 'wide']).default('landscape'),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  organization: z.string().trim().max(120).optional().default(''),
  topic: z.string().trim().min(2).max(100),
  message: z.string().trim().min(10).max(3000),
});

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || `item-${Date.now()}`
  );
}

// ---------- Auth Helpers (scrypt + HMAC Bearer Token) ----------

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSessionToken(role: 'admin'): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'saiful-admin',
      role,
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!timingSafeCompare(sig, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}

function isEnvPasswordSet(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

// ---------- Auth Endpoints ----------

app.get('/api/auth/status', (_req, res) => {
  const envConfigured = isEnvPasswordSet();
  const stored = readAdminAuth();
  res.json({
    configured: envConfigured || Boolean(stored),
    source: envConfigured ? 'env' : stored ? 'claimed' : 'unclaimed',
    smtpConfigured: isSmtpConfigured(),
  });
});

app.post('/api/auth/setup', (req, res) => {
  if (isEnvPasswordSet()) {
    res.status(403).json({
      error: 'Admin password is managed by the server environment configuration.',
    });
    return;
  }
  if (readAdminAuth()) {
    res.status(409).json({
      error: 'Admin password has already been set. Please sign in.',
    });
    return;
  }
  const parsed = z
    .object({ password: z.string().min(8, 'Use at least 8 characters.').max(128) })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password.' });
    return;
  }
  const { salt, hash } = hashPassword(parsed.data.password);
  writeAdminAuth({
    salt,
    passwordHash: hash,
    claimedAt: new Date().toISOString(),
  });
  const token = signSessionToken('admin');
  res.status(201).json({ token, message: 'Admin password saved.' });
});

app.post('/api/auth/login', (req, res) => {
  const parsed = z
    .object({ password: z.string().min(1).max(128) })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }

  const candidate = parsed.data.password;
  if (isEnvPasswordSet()) {
    const envPass = process.env.ADMIN_PASSWORD!.trim();
    const { hash: expectedHash, salt } = hashPassword(envPass);
    const { hash: candidateHash } = hashPassword(candidate, salt);
    if (!timingSafeCompare(expectedHash, candidateHash)) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }
    res.json({ token: signSessionToken('admin') });
    return;
  }

  const stored = readAdminAuth();
  if (!stored) {
    res.status(409).json({ error: 'Admin account not set up yet. Claim an admin password first.' });
    return;
  }

  const { hash: candidateHash } = hashPassword(candidate, stored.salt);
  if (!timingSafeCompare(stored.passwordHash, candidateHash)) {
    res.status(401).json({ error: 'Incorrect password.' });
    return;
  }
  res.json({ token: signSessionToken('admin') });
});

app.post('/api/auth/logout', (_req, res) => {
  res.json({ ok: true });
});

// ---------- Public Read Endpoints ----------

app.get('/api/portfolio', (_req, res) => {
  res.json(readPortfolio());
});

app.get('/api/projects', (_req, res) => {
  res.json(readPortfolio().projects);
});

app.get('/api/posts', (_req, res) => {
  res.json(readPortfolio().posts);
});

app.get('/api/updates', (_req, res) => {
  res.json(readPortfolio().updates);
});

app.get('/api/gallery', (_req, res) => {
  res.json(readPortfolio().gallery);
});

// ---------- Contact Endpoint (Persists + Real SMTP Notification if configured) ----------

app.post('/api/contact', async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please complete all required fields.',
    });
    return;
  }

  const now = new Date().toISOString();
  const inquiry: InquiryItem = {
    id: `inq-${crypto.randomUUID()}`,
    name: parsed.data.name,
    email: parsed.data.email,
    organization: parsed.data.organization,
    topic: parsed.data.topic,
    message: parsed.data.message,
    createdAt: now,
    status: 'new',
    emailNotification: 'queued_no_smtp',
  };

  inquiry.emailNotification = await sendContactNotification(inquiry);
  const existing = readInquiries();
  existing.unshift(inquiry);
  writeInquiries(existing);

  res.status(201).json({
    id: inquiry.id,
    emailNotification: inquiry.emailNotification,
    message:
      inquiry.emailNotification === 'sent'
        ? 'Your message was received and an email notification has been sent.'
        : 'Your message was saved securely to the inbox. Configure SMTP credentials in .env to enable live email forwarding.',
  });
});

// ---------- Admin Protected CRUD Endpoints ----------

app.post('/api/projects', requireAdmin, (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' });
    return;
  }
  const store = readPortfolio();
  const id = `proj-${crypto.randomUUID().slice(0, 8)}`;
  const created: ProjectItem = {
    id,
    slug: `${slugify(parsed.data.title)}-${id.slice(-4)}`,
    ...parsed.data,
    externalUrl: parsed.data.externalUrl || undefined,
    repoUrl: parsed.data.repoUrl || undefined,
    imageUrl: parsed.data.imageUrl || undefined,
  };
  store.projects.unshift(created);
  writePortfolio(store);
  res.status(201).json(created);
});

app.put('/api/projects/:id', requireAdmin, (req, res) => {
  const parsed = projectSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' });
    return;
  }
  const store = readPortfolio();
  const idx = store.projects.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  const updated: ProjectItem = {
    ...store.projects[idx],
    ...parsed.data,
    externalUrl: parsed.data.externalUrl || undefined,
    repoUrl: parsed.data.repoUrl || undefined,
    imageUrl: parsed.data.imageUrl || undefined,
  };
  store.projects[idx] = updated;
  writePortfolio(store);
  res.json(updated);
});

app.delete('/api/projects/:id', requireAdmin, (req, res) => {
  const store = readPortfolio();
  const next = store.projects.filter((p) => p.id !== req.params.id);
  if (next.length === store.projects.length) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }
  store.projects = next;
  writePortfolio(store);
  res.json({ ok: true });
});

app.post('/api/posts', requireAdmin, (req, res) => {
  const parsed = postSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid post data.' });
    return;
  }
  const store = readPortfolio();
  const id = `post-${crypto.randomUUID().slice(0, 8)}`;
  const created: BlogPost = {
    id,
    slug: `${slugify(parsed.data.title)}-${id.slice(-4)}`,
    ...parsed.data,
  };
  store.posts.unshift(created);
  writePortfolio(store);
  res.status(201).json(created);
});

app.delete('/api/posts/:id', requireAdmin, (req, res) => {
  const store = readPortfolio();
  const next = store.posts.filter((p) => p.id !== req.params.id);
  if (next.length === store.posts.length) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  store.posts = next;
  writePortfolio(store);
  res.json({ ok: true });
});

app.post('/api/updates', requireAdmin, (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update data.' });
    return;
  }
  const store = readPortfolio();
  const created: UpdateItem = {
    id: `upd-${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
  };
  store.updates.unshift(created);
  writePortfolio(store);
  res.status(201).json(created);
});

app.delete('/api/updates/:id', requireAdmin, (req, res) => {
  const store = readPortfolio();
  const next = store.updates.filter((u) => u.id !== req.params.id);
  if (next.length === store.updates.length) {
    res.status(404).json({ error: 'Update not found.' });
    return;
  }
  store.updates = next;
  writePortfolio(store);
  res.json({ ok: true });
});

app.post('/api/gallery', requireAdmin, (req, res) => {
  const parsed = gallerySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid gallery item.' });
    return;
  }
  const store = readPortfolio();
  const created: GalleryItem = {
    id: `gal-${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
  };
  store.gallery.unshift(created);
  writePortfolio(store);
  res.status(201).json(created);
});

app.delete('/api/gallery/:id', requireAdmin, (req, res) => {
  const store = readPortfolio();
  const next = store.gallery.filter((g) => g.id !== req.params.id);
  if (next.length === store.gallery.length) {
    res.status(404).json({ error: 'Gallery item not found.' });
    return;
  }
  store.gallery = next;
  writePortfolio(store);
  res.json({ ok: true });
});

app.get('/api/inquiries', requireAdmin, (_req, res) => {
  res.json(readInquiries());
});

app.patch('/api/inquiries/:id', requireAdmin, (req, res) => {
  const parsed = z
    .object({ status: z.enum(['new', 'read', 'archived']) })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  const items = readInquiries();
  const target = items.find((i) => i.id === req.params.id);
  if (!target) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }
  target.status = parsed.data.status;
  writeInquiries(items);
  res.json(target);
});

app.delete('/api/inquiries/:id', requireAdmin, (req, res) => {
  const items = readInquiries();
  const next = items.filter((i) => i.id !== req.params.id);
  if (next.length === items.length) {
    res.status(404).json({ error: 'Inquiry not found.' });
    return;
  }
  writeInquiries(next);
  res.json({ ok: true });
});

// ---------- Real Full Project ZIP Export Endpoint ----------

const EXCLUDED_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.vite',
  '.next',
  'tmp',
]);

const EXCLUDED_FILES = new Set([
  '.env',
  '.env.local',
  '.env.production',
  'server.js',
  'auth.json',
  'inquiries.json',
]);

function appendDirectoryToArchive(
  archive: ZipArchive,
  baseDir: string,
  currentDir: string
): void {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const absPath = path.resolve(currentDir, entry.name);
    if (!absPath.startsWith(baseDir + path.sep)) continue;
    const relPath = path.relative(baseDir, absPath);

    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      appendDirectoryToArchive(archive, baseDir, absPath);
    } else if (entry.isFile()) {
      if (EXCLUDED_FILES.has(entry.name)) continue;
      if (entry.name.endsWith('.tmp') || entry.name.endsWith('.log')) continue;
      if (relPath.startsWith(`server${path.sep}data${path.sep}`)) {
        // Only export store.json, never auth/inquiries
        if (entry.name !== 'store.json') continue;
      }
      archive.file(absPath, { name: path.join('saiful-nayem-portfolio', relPath) });
    }
  }
}

app.get('/api/export-zip', (_req, res) => {
  const workspaceRoot = path.resolve(process.cwd());
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="saiful-islam-nayem-portfolio.zip"'
  );
  res.setHeader('Cache-Control', 'no-store');

  const archive = new ZipArchive({ zlib: { level: 6 } });
  archive.on('error', (err: ArchiverError) => {
    console.error('Archive error:', err.message);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to generate project archive.' });
    } else {
      res.end();
    }
  });

  archive.pipe(res);
  appendDirectoryToArchive(archive, workspaceRoot, workspaceRoot);
  void archive.finalize();
});

// ---------- Vite Dev Middleware / Production Static Serving ----------

async function startServer(): Promise<void> {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

void startServer();

# Saiful Islam Nayem — Personal Portfolio & Dynamic Platform

Founder of **Edu Assists** (`https://eduassists.com`) · MSc in Advanced Data Science (London South Bank University) · BSc in Computer Science & Engineering (National University, Bangladesh).

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm start
```

## Included Features

- **Home**: Editorial hero, proof strip, interactive Edu Assists program-fit matching preview, featured work Bento grid, latest updates, journal preview, and one-click project ZIP download.
- **Projects (`/projects`)**: All 11 individual LSBU MSc Advanced Data Science projects, the flagship Edu Assists platform, and the BSc final year mathematics thesis, with category filtering, search, and detailed case-study modals.
- **Interactive Resume (`/resume`)**: Expandable experience and education timeline, filterable competency matrix, and print-to-PDF support.
- **Journal (`/journal`)**: Dynamic essays with category filters and a focused monograph reader modal.
- **Photo Gallery (`/gallery`)**: Masonry gallery with fullscreen lightbox (`ESC` and arrow keys).
- **Present Updates (`/updates`)**: Living founder changelog.
- **Contact (`/contact`)**: Validated contact form saved persistently with optional real SMTP email notifications via Nodemailer.
- **Admin CMS (`/admin`)**: Password-protected content dashboard using `scrypt` hashing and signed Bearer session tokens to manage projects, articles, updates, gallery entries, and contact inquiries.

## Optional Environment Variables

See `.env.example` for:
- `ADMIN_PASSWORD` — overrides the first-run Admin setup password.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `CONTACT_NOTIFY_TO` — enables live email notifications from `/api/contact`.
- `MONGODB_URI` & `BETTER_AUTH_SECRET` — documented in `docs/MONGODB_BETTER_AUTH_GUIDE.md` if migrating to MongoDB + Better Auth on external hosting.

## Downloadable Archive Security

The `/api/export-zip` endpoint streams a clean archive excluding `node_modules`, `dist`, `.git`, `.env`, `server/data/auth.json`, and `server/data/inquiries.json`.

# Adapting to MongoDB, Better Auth & Next.js (Optional External Deployment)

This live application runs cleanly on **React 19 + Vite + Tailwind CSS v4 + Express + persistent JSON storage** so it starts instantly with zero external database setup.

If you later deploy on your own infrastructure with **MongoDB (Mongoose)** and **Better Auth**, every domain model in `src/types.ts` maps cleanly:

## 1. Mongoose Schema Blueprints

```ts
// models/Project.ts
import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },
  indexLabel: { type: String, required: true },
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  category: {
    type: String,
    enum: ['Edu Assists', 'LSBU MSc', 'BSc Mathematics', 'NLP & AI', 'Analytics'],
    required: true,
  },
  year: String,
  institution: String,
  featured: { type: Boolean, default: false },
  summary: String,
  problem: String,
  methodology: String,
  outcome: String,
  stack: [String],
  metricLabel: String,
  metricValue: String,
  externalUrl: String,
  repoUrl: String,
  imageUrl: String,
}, { timestamps: true });

export const ProjectModel =
  mongoose.models.Project || mongoose.model('Project', ProjectSchema);
```

Mirror the same pattern for `Post`, `Update`, `GalleryItem`, and `Inquiry`.

## 2. Better Auth Setup (External Hosting)

```ts
import { betterAuth } from 'better-auth';
import { mongodbAdapter } from 'better-auth/adapters/mongodb';
import { client } from './db';

export const auth = betterAuth({
  database: mongodbAdapter(client.db()),
  emailAndPassword: { enabled: true },
  secret: process.env.BETTER_AUTH_SECRET,
});
```

Replace the `requireAdmin` middleware in `server.ts` with Better Auth's `auth.api.getSession({ headers })` check.

## 3. Environment Setup

Configure `MONGODB_URI`, `BETTER_AUTH_SECRET`, and your SMTP variables inside your hosting provider's secrets manager—never commit `.env` files to source control.

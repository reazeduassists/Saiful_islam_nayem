import fs from 'fs';
import path from 'path';
import type { InquiryItem, PortfolioPayload } from '../src/types';
import { SEED_PORTFOLIO } from './seedData';

const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const INQUIRIES_PATH = path.join(DATA_DIR, 'inquiries.json');
const AUTH_PATH = path.join(DATA_DIR, 'auth.json');

export interface AdminAuthRecord {
  salt: string;
  passwordHash: string;
  claimedAt: string;
}

function ensureDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function atomicWriteJson(filePath: string, data: unknown): void {
  ensureDir();
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function readPortfolio(): PortfolioPayload {
  ensureDir();
  if (!fs.existsSync(STORE_PATH)) {
    atomicWriteJson(STORE_PATH, SEED_PORTFOLIO);
    return structuredClone(SEED_PORTFOLIO);
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    return JSON.parse(raw) as PortfolioPayload;
  } catch {
    atomicWriteJson(STORE_PATH, SEED_PORTFOLIO);
    return structuredClone(SEED_PORTFOLIO);
  }
}

export function writePortfolio(payload: PortfolioPayload): void {
  atomicWriteJson(STORE_PATH, payload);
}

export function readInquiries(): InquiryItem[] {
  ensureDir();
  if (!fs.existsSync(INQUIRIES_PATH)) {
    atomicWriteJson(INQUIRIES_PATH, []);
    return [];
  }
  try {
    const raw = fs.readFileSync(INQUIRIES_PATH, 'utf8');
    return JSON.parse(raw) as InquiryItem[];
  } catch {
    return [];
  }
}

export function writeInquiries(inquiries: InquiryItem[]): void {
  atomicWriteJson(INQUIRIES_PATH, inquiries);
}

export function readAdminAuth(): AdminAuthRecord | null {
  ensureDir();
  if (!fs.existsSync(AUTH_PATH)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(AUTH_PATH, 'utf8');
    const parsed = JSON.parse(raw) as AdminAuthRecord;
    if (parsed.salt && parsed.passwordHash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeAdminAuth(record: AdminAuthRecord): void {
  atomicWriteJson(AUTH_PATH, record);
}

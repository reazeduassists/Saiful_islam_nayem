export type ProjectCategory =
  | 'Edu Assists'
  | 'LSBU MSc'
  | 'BSc Mathematics'
  | 'NLP & AI'
  | 'Analytics';

export interface ProjectItem {
  id: string;
  slug: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  year: string;
  institution: string;
  featured: boolean;
  summary: string;
  problem: string;
  methodology: string;
  outcome: string;
  stack: string[];
  metricLabel: string;
  metricValue: string;
  externalUrl?: string;
  repoUrl?: string;
  imageUrl?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  readTime: string;
  featured: boolean;
  paragraphs: string[];
  keyTakeaway: string;
}

export interface UpdateItem {
  id: string;
  date: string;
  title: string;
  area: 'Edu Assists' | 'Research' | 'Speaking' | 'Personal' | 'Community';
  detail: string;
  location: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  location: string;
  year: string;
  cameraNote: string;
  imageUrl: string;
  aspect: 'portrait' | 'landscape' | 'wide';
}

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  organization: string;
  topic: string;
  message: string;
  createdAt: string;
  status: 'new' | 'read' | 'archived';
  emailNotification: 'sent' | 'queued_no_smtp' | 'failed';
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  summary: string;
  highlights: string[];
  tags: string[];
}

export interface ResumeEducation {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  thesisTitle: string;
  highlights: string[];
}

export interface SkillGroup {
  id: string;
  domain: 'Data Science & ML' | 'Full-Stack & Systems' | 'Mathematics & Research' | 'Product & Venture';
  skills: string[];
  focusNote: string;
}

export interface PortfolioProfile {
  name: string;
  shortName: string;
  role: string;
  company: string;
  companyUrl: string;
  email: string;
  locations: string;
  headline: string;
  bio: string;
  portraitUrl: string;
  availability: string;
  stats: { value: string; label: string; context: string }[];
  experience: ResumeExperience[];
  education: ResumeEducation[];
  skillGroups: SkillGroup[];
  certifications: { title: string; issuer: string; year: string }[];
}

export interface PortfolioPayload {
  profile: PortfolioProfile;
  projects: ProjectItem[];
  posts: BlogPost[];
  updates: UpdateItem[];
  gallery: GalleryItem[];
}

export type ArticleStatus = 'draft' | 'published';

export const ARTICLE_CATEGORIES = [
  'Strategi Marketing',
  'Marketing Islam',
  'Negosiasi Lapangan',
  'Wawasan Industri',
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number] | string;

export interface MetricItem {
  value: string;
  label: string;
}

export interface SkillItem {
  number: string;
  title: string;
  description: string;
  highlights: string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
}

export interface ProfileData {
  fullName: string;
  roleTitle: string;
  heroHeadline: string;
  heroSubheadline: string;
  shortBio: string;
  fullBio: string;
  portraitUrl: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  metrics: MetricItem[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
}

export interface ArticleItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  publishedDate: string;
  excerpt: string;
  content: string;
  coverImage: string;
  status: ArticleStatus;
  authorUid?: string;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

export interface ArticleInput {
  title: string;
  category: string;
  publishedDate: string;
  excerpt?: string;
  content: string;
  coverImage?: string;
  status: ArticleStatus;
}

export interface ContactMessageItem {
  id: string;
  senderName: string;
  senderEmail: string;
  company: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt?: string | Date | null;
}

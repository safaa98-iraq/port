export type Language = 'en' | 'ar';
export type Localized = { en: string; ar?: string };
export type ProjectLayout = 'browser' | 'desktop' | 'mobile-grid' | 'full-bleed' | 'split';
export interface ProjectImage {
  src: string;
  alt: Localized;
  caption?: Localized;
  width: number;
  height: number;
}
export interface Project {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: Localized;
  year?: number;
  role?: Localized;
  technologies: string[];
  coverImage?: ProjectImage;
  gallery: ProjectImage[];
  layout: ProjectLayout;
  background: 'dark' | 'light' | 'yellow';
  problem?: Localized;
  contribution?: Localized;
  features: Localized[];
  liveUrl?: string;
  githubUrl?: string;
  featured: boolean;
  order: number;
  status: 'draft' | 'published';
}
export interface Skill {
  id: string;
  name: string;
  group: 'frontend' | 'backend' | 'data' | 'tools';
  icon?: string;
  order: number;
  visible: boolean;
}
export const localized = (value: Localized, language: Language): string => value[language] || value.en;

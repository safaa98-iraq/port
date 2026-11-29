/** Content model stored in content/data.json. Shared by the site build and the admin app. */
export type Variant = { w: number; h: number; path: string };
export type Media = {
  id: number;
  kind: 'image' | 'video';
  /** Path under public/, e.g. "uploads/2026/11/abc.webp" */
  path: string;
  name: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  alt: string;
  variants: Variant[];
  created_at: string;
};
export type GalleryItem = { media_id: number; caption: string };
export type Project = {
  id: number;
  slug: string;
  title: string;
  kind: string;
  summary: string;
  body: string;
  client: string;
  year: string;
  url: string;
  tags: string;
  cover_id: number | null;
  gallery: GalleryItem[];
  color1: string;
  color2: string;
  status: 'draft' | 'published';
  featured: boolean;
  concept: boolean;
  seo_title: string;
  seo_description: string;
  focus_keyword: string;
  updated_at: string;
};
export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_id: number | null;
  tags: string;
  status: 'draft' | 'published';
  /** ISO date-time (UTC) */
  published_at: string | null;
  seo_title: string;
  seo_description: string;
  focus_keyword: string;
  canonical_url: string;
  noindex: boolean;
  updated_at: string;
};
export type Settings = {
  site_name: string;
  site_tagline: string;
  site_description: string;
  site_url: string;
  founded: string;
  city: string;
  instagram: string;
  whatsapp: string;
  email: string;
  phone: string;
  handle: string;
  google_verification: string;
  bing_verification: string;
};
export type SiteData = { version: number; settings: Settings; media: Media[]; projects: Project[]; posts: Post[] };

export type ProjectFull = Project & { cover: Media | null; media: (Media & { caption: string })[] };
export type PostFull = Post & { cover: Media | null };

export const splitTags = (s: string) =>
  s
    .split(/[،,]/)
    .map((t) => t.trim())
    .filter(Boolean);

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import type { Media, Post, PostFull, Project, ProjectFull, Settings, SiteData } from './types';
import { splitTags, BASE_PATH } from './types';

export type { Media, Post, PostFull, Project, ProjectFull, Settings };
export { splitTags };

let cache: SiteData | null = null;
function data(): SiteData {
  if (!cache || process.env.NODE_ENV === 'development')
    cache = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content', 'data.json'), 'utf8')) as SiteData;
  return cache;
}

export const getSettings = (): Settings => data().settings;
export function siteUrl() {
  const u = (process.env.SITE_URL || getSettings().site_url || `http://localhost:3000${BASE_PATH}`).trim();
  return u.replace(/\/+$/, '');
}

export const getMedia = (id: number | null | undefined) => (id ? data().media.find((m) => m.id === id) || null : null);

function fillProject(p: Project): ProjectFull {
  const media = p.gallery
    .map((g) => {
      const m = getMedia(g.media_id);
      return m ? { ...m, caption: g.caption } : null;
    })
    .filter(Boolean) as ProjectFull['media'];
  return { ...p, cover: getMedia(p.cover_id), media };
}
export const listProjects = (o: { published?: boolean } = {}) =>
  data()
    .projects.filter((p) => !o.published || p.status === 'published')
    .map(fillProject);
export const getProjectBySlug = (slug: string) => {
  const p = data().projects.find((x) => x.slug === slug && x.status === 'published');
  return p ? fillProject(p) : null;
};

const isLive = (p: Post) => p.status === 'published' && !!p.published_at && new Date(p.published_at) <= new Date();
const byDate = (a: Post, b: Post) => (b.published_at || '').localeCompare(a.published_at || '');
const fillPost = (p: Post): PostFull => ({ ...p, cover: getMedia(p.cover_id) });

export function listPosts(o: { tag?: string; limit?: number; offset?: number } = {}) {
  let rows = data().posts.filter(isLive).sort(byDate);
  if (o.tag) rows = rows.filter((p) => splitTags(p.tags).includes(o.tag!));
  return rows.slice(o.offset ?? 0, (o.offset ?? 0) + (o.limit ?? 10000)).map(fillPost);
}
export const countPosts = (o: { tag?: string } = {}) => listPosts(o).length;
export const getPostBySlug = (slug: string) => {
  const p = data().posts.find((x) => x.slug === slug && isLive(x));
  return p ? fillPost(p) : null;
};
export function allTags() {
  const counts = new Map<string, number>();
  for (const p of listPosts()) for (const t of splitTags(p.tags)) counts.set(t, (counts.get(t) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}
export function relatedPosts(post: Post, limit = 3) {
  const tags = splitTags(post.tags);
  return listPosts()
    .filter((p) => p.id !== post.id)
    .map((p) => ({ p, s: splitTags(p.tags).filter((t) => tags.includes(t)).length }))
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.p);
}

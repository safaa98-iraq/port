import 'server-only';
import { db } from './db';
import { DEFAULT_SETTINGS } from './seed';

export type Variant = { w: number; h: number; path: string };
export type Media = {
  id: number;
  kind: 'image' | 'video';
  path: string;
  original_name: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  alt: string;
  variants: Variant[];
  created_at: string;
};
type MediaRow = Omit<Media, 'variants'> & { variants: string };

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
  color1: string;
  color2: string;
  status: 'draft' | 'published';
  featured: number;
  concept: number;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  focus_keyword: string;
  created_at: string;
  updated_at: string;
};
export type ProjectFull = Project & { cover: Media | null; gallery: (Media & { caption: string })[] };

export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_id: number | null;
  tags: string;
  status: 'draft' | 'published';
  published_at: string | null;
  seo_title: string;
  seo_description: string;
  focus_keyword: string;
  canonical_url: string;
  noindex: number;
  created_at: string;
  updated_at: string;
};
export type PostFull = Post & { cover: Media | null };

export const splitTags = (s: string) =>
  s
    .split(/[،,]/)
    .map((t) => t.trim())
    .filter(Boolean);

function toMedia(r: MediaRow | undefined): Media | null {
  if (!r) return null;
  let variants: Variant[] = [];
  try {
    variants = JSON.parse(r.variants);
  } catch {}
  return { ...r, variants };
}

/* ---------- media ---------- */
export function getMedia(id: number | null | undefined) {
  if (!id) return null;
  return toMedia(db().prepare('SELECT * FROM media WHERE id = ?').get(id) as MediaRow | undefined);
}
export function listMedia(kind?: 'image' | 'video') {
  const rows = (
    kind
      ? db().prepare('SELECT * FROM media WHERE kind = ? ORDER BY id DESC').all(kind)
      : db().prepare('SELECT * FROM media ORDER BY id DESC').all()
  ) as MediaRow[];
  return rows.map((r) => toMedia(r)!);
}
export function mediaUsage(id: number) {
  const n = (sql: string) => (db().prepare(sql).get(id, id) as { c: number }).c;
  return (
    n('SELECT (SELECT COUNT(*) FROM projects WHERE cover_id = ?) + (SELECT COUNT(*) FROM project_media WHERE media_id = ?) c') +
    n('SELECT (SELECT COUNT(*) FROM posts WHERE cover_id = ?) + (SELECT COUNT(*) FROM posts WHERE instr(body, \'/media/\' || ?) > 0) c')
  );
}

/* ---------- projects ---------- */
function fillProject(p: Project): ProjectFull {
  const gallery = (
    db()
      .prepare(
        'SELECT m.*, pm.caption FROM project_media pm JOIN media m ON m.id = pm.media_id WHERE pm.project_id = ? ORDER BY pm.sort_order, m.id',
      )
      .all(p.id) as (MediaRow & { caption: string })[]
  ).map((r) => ({ ...toMedia(r)!, caption: r.caption }));
  return { ...p, cover: getMedia(p.cover_id), gallery };
}
export function listProjects(opts: { published?: boolean } = {}) {
  const rows = db()
    .prepare(
      `SELECT * FROM projects ${opts.published ? "WHERE status = 'published'" : ''} ORDER BY sort_order, id DESC`,
    )
    .all() as Project[];
  return rows.map(fillProject);
}
export function getProject(id: number) {
  const p = db().prepare('SELECT * FROM projects WHERE id = ?').get(id) as Project | undefined;
  return p ? fillProject(p) : null;
}
export function getProjectBySlug(slug: string, published = true) {
  const p = db()
    .prepare(`SELECT * FROM projects WHERE slug = ? ${published ? "AND status = 'published'" : ''}`)
    .get(slug) as Project | undefined;
  return p ? fillProject(p) : null;
}

/* ---------- posts ---------- */
const PUBLISHED = "status = 'published' AND published_at IS NOT NULL AND published_at <= datetime('now')";
function fillPost(p: Post): PostFull {
  return { ...p, cover: getMedia(p.cover_id) };
}
export function listPosts(opts: { published?: boolean; tag?: string; limit?: number; offset?: number } = {}) {
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (opts.published) where.push(PUBLISHED);
  if (opts.tag) {
    where.push("('،' || replace(tags, ',', '،') || '،') LIKE ?");
    args.push(`%${opts.tag}%`);
  }
  const sql = `SELECT * FROM posts ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    ORDER BY COALESCE(published_at, updated_at) DESC LIMIT ? OFFSET ?`;
  const rows = db()
    .prepare(sql)
    .all(...args, opts.limit ?? 1000, opts.offset ?? 0) as Post[];
  return rows.map(fillPost);
}
export function countPosts(opts: { published?: boolean; tag?: string } = {}) {
  const where: string[] = [];
  const args: string[] = [];
  if (opts.published) where.push(PUBLISHED);
  if (opts.tag) {
    where.push("('،' || replace(tags, ',', '،') || '،') LIKE ?");
    args.push(`%${opts.tag}%`);
  }
  return (
    db()
      .prepare(`SELECT COUNT(*) c FROM posts ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`)
      .get(...args) as { c: number }
  ).c;
}
export function getPost(id: number) {
  const p = db().prepare('SELECT * FROM posts WHERE id = ?').get(id) as Post | undefined;
  return p ? fillPost(p) : null;
}
export function getPostBySlug(slug: string, published = true) {
  const p = db()
    .prepare(`SELECT * FROM posts WHERE slug = ? ${published ? 'AND ' + PUBLISHED : ''}`)
    .get(slug) as Post | undefined;
  return p ? fillPost(p) : null;
}
export function allTags() {
  const counts = new Map<string, number>();
  for (const p of db().prepare(`SELECT tags FROM posts WHERE ${PUBLISHED}`).all() as { tags: string }[])
    for (const t of splitTags(p.tags)) counts.set(t, (counts.get(t) || 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}
export function relatedPosts(post: Post, limit = 3) {
  const tags = splitTags(post.tags);
  const all = listPosts({ published: true }).filter((p) => p.id !== post.id);
  return all
    .map((p) => ({ p, score: splitTags(p.tags).filter((t) => tags.includes(t)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}

/* ---------- settings ---------- */
export type Settings = typeof DEFAULT_SETTINGS;
export function getSettings(): Settings {
  const s = { ...DEFAULT_SETTINGS };
  for (const r of db().prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[])
    (s as Record<string, string>)[r.key] = r.value;
  return s;
}
export function siteUrl() {
  const u = (process.env.SITE_URL || getSettings().site_url || 'http://localhost:3000').trim();
  return u.replace(/\/+$/, '');
}

'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import {
  checkCredentials,
  clearLoginFailures,
  createSession,
  destroySession,
  loginThrottled,
  noteLoginFailure,
  requireAdmin,
} from '@/lib/auth';
import { hashPassword, verifyPassword } from '@/lib/password';
import { getMedia, listMedia, mediaUsage, siteUrl } from '@/lib/repo';
import { deleteMediaFiles } from '@/lib/media';
import { renderMarkdown } from '@/lib/markdown';
import { slugify } from '@/lib/text';
import { DEFAULT_SETTINGS } from '@/lib/seed';

type Result = { ok: true; id?: number; slug?: string } | { ok: false; error: string };

const str = (v: unknown, max = 20000) => (typeof v === 'string' ? v : '').trim().slice(0, max);
const color = (v: unknown, d: string) => (/^#[0-9a-f]{6}$/i.test(str(v)) ? str(v) : d);
const idOrNull = (v: unknown) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);

function uniqueSlug(table: 'projects' | 'posts', wanted: string, id: number | null) {
  const base = slugify(wanted) || `${table === 'posts' ? 'post' : 'project'}-${Date.now().toString(36)}`;
  let slug = base;
  let n = 2;
  while (db().prepare(`SELECT id FROM ${table} WHERE slug = ? AND id != ?`).get(slug, id ?? 0)) slug = `${base}-${n++}`;
  return slug;
}

function refreshSite() {
  revalidatePath('/', 'layout');
}

/* ---------- auth ---------- */
export async function login(_: unknown, form: FormData): Promise<{ error?: string }> {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const email = str(form.get('email'), 200);
  if (loginThrottled(ip + email)) return { error: 'محاولات كثيرة. حاولي بعد 15 دقيقة.' };
  const uid = checkCredentials(email, str(form.get('password'), 500));
  if (!uid) {
    noteLoginFailure(ip + email);
    return { error: 'البريد أو كلمة المرور غير صحيحة.' };
  }
  clearLoginFailures(ip + email);
  await createSession(uid);
  redirect('/admin');
}

export async function logout() {
  await destroySession();
  redirect('/admin/login');
}

export async function changePassword(current: string, next: string): Promise<Result> {
  const admin = await requireAdmin();
  if (next.length < 10) return { ok: false, error: 'كلمة المرور الجديدة يجب ألا تقل عن 10 أحرف.' };
  const row = db().prepare('SELECT password_hash FROM users WHERE id = ?').get(admin.id) as { password_hash: string };
  if (!verifyPassword(current, row.password_hash)) return { ok: false, error: 'كلمة المرور الحالية غير صحيحة.' };
  db().prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(next), admin.id);
  return { ok: true };
}

/* ---------- projects ---------- */
export async function createProject() {
  await requireAdmin();
  const slug = uniqueSlug('projects', `مشروع-جديد`, null);
  const max = (db().prepare('SELECT COALESCE(MAX(sort_order), -1) m FROM projects').get() as { m: number }).m;
  const r = db().prepare("INSERT INTO projects (slug, title, sort_order) VALUES (?, 'مشروع جديد', ?)").run(slug, max + 1);
  redirect(`/admin/projects/${r.lastInsertRowid}`);
}

export async function saveProject(id: number, d: Record<string, unknown>): Promise<Result> {
  await requireAdmin();
  const title = str(d.title, 200);
  if (!title) return { ok: false, error: 'العنوان مطلوب.' };
  const slug = uniqueSlug('projects', str(d.slug, 120) || title, id);
  db()
    .prepare(
      `UPDATE projects SET slug=@slug, title=@title, kind=@kind, summary=@summary, body=@body, client=@client, year=@year, url=@url, tags=@tags,
       cover_id=@cover_id, color1=@color1, color2=@color2, status=@status, featured=@featured, concept=@concept,
       seo_title=@seo_title, seo_description=@seo_description, focus_keyword=@focus_keyword, updated_at=datetime('now') WHERE id=@id`,
    )
    .run({
      id,
      slug,
      title,
      kind: str(d.kind, 120),
      summary: str(d.summary, 600),
      body: str(d.body, 100000),
      client: str(d.client, 200),
      year: str(d.year, 20),
      url: /^https?:\/\//.test(str(d.url)) ? str(d.url, 500) : '',
      tags: str(d.tags, 300),
      cover_id: idOrNull(d.cover_id),
      color1: color(d.color1, '#2E6CC4'),
      color2: color(d.color2, '#4E8CF0'),
      status: d.status === 'published' ? 'published' : 'draft',
      featured: d.featured ? 1 : 0,
      concept: d.concept ? 1 : 0,
      seo_title: str(d.seo_title, 120),
      seo_description: str(d.seo_description, 300),
      focus_keyword: str(d.focus_keyword, 100),
    });
  refreshSite();
  return { ok: true, id, slug };
}

export async function deleteProject(id: number) {
  await requireAdmin();
  db().prepare('DELETE FROM projects WHERE id = ?').run(id);
  refreshSite();
  redirect('/admin/projects');
}

export async function moveProject(id: number, dir: -1 | 1) {
  await requireAdmin();
  const rows = db().prepare('SELECT id FROM projects ORDER BY sort_order, id DESC').all() as { id: number }[];
  const i = rows.findIndex((r) => r.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return;
  [rows[i], rows[j]] = [rows[j], rows[i]];
  const up = db().prepare('UPDATE projects SET sort_order = ? WHERE id = ?');
  db().transaction(() => rows.forEach((r, k) => up.run(k, r.id)))();
  refreshSite();
  revalidatePath('/admin/projects');
}

export async function saveGallery(projectId: number, items: { media_id: number; caption: string }[]): Promise<Result> {
  await requireAdmin();
  const tx = db().transaction(() => {
    db().prepare('DELETE FROM project_media WHERE project_id = ?').run(projectId);
    const ins = db().prepare('INSERT INTO project_media (project_id, media_id, sort_order, caption) VALUES (?, ?, ?, ?)');
    items.forEach((it, i) => {
      if (getMedia(it.media_id)) ins.run(projectId, it.media_id, i, str(it.caption, 300));
    });
  });
  tx();
  db().prepare("UPDATE projects SET updated_at = datetime('now') WHERE id = ?").run(projectId);
  refreshSite();
  return { ok: true };
}

/* ---------- posts ---------- */
export async function createPost() {
  await requireAdmin();
  const slug = uniqueSlug('posts', 'مقال-جديد', null);
  const r = db().prepare("INSERT INTO posts (slug, title) VALUES (?, 'مقال جديد')").run(slug);
  redirect(`/admin/posts/${r.lastInsertRowid}`);
}

export async function savePost(id: number, d: Record<string, unknown>): Promise<Result> {
  await requireAdmin();
  const title = str(d.title, 200);
  if (!title) return { ok: false, error: 'العنوان مطلوب.' };
  const slug = uniqueSlug('posts', str(d.slug, 120) || title, id);
  const status = d.status === 'published' ? 'published' : 'draft';
  let published_at: string | null = str(d.published_at, 40) || null;
  if (published_at) {
    const t = new Date(published_at);
    published_at = isNaN(+t) ? null : t.toISOString().slice(0, 19).replace('T', ' ');
  }
  if (status === 'published' && !published_at) published_at = new Date().toISOString().slice(0, 19).replace('T', ' ');
  db()
    .prepare(
      `UPDATE posts SET slug=@slug, title=@title, excerpt=@excerpt, body=@body, cover_id=@cover_id, tags=@tags, status=@status,
       published_at=@published_at, seo_title=@seo_title, seo_description=@seo_description, focus_keyword=@focus_keyword,
       canonical_url=@canonical_url, noindex=@noindex, updated_at=datetime('now') WHERE id=@id`,
    )
    .run({
      id,
      slug,
      title,
      excerpt: str(d.excerpt, 500),
      body: str(d.body, 200000),
      cover_id: idOrNull(d.cover_id),
      tags: str(d.tags, 300),
      status,
      published_at,
      seo_title: str(d.seo_title, 120),
      seo_description: str(d.seo_description, 300),
      focus_keyword: str(d.focus_keyword, 100),
      canonical_url: /^https?:\/\//.test(str(d.canonical_url)) ? str(d.canonical_url, 500) : '',
      noindex: d.noindex ? 1 : 0,
    });
  refreshSite();
  return { ok: true, id, slug };
}

export async function deletePost(id: number) {
  await requireAdmin();
  db().prepare('DELETE FROM posts WHERE id = ?').run(id);
  refreshSite();
  redirect('/admin/posts');
}

export async function previewMarkdown(md: string) {
  await requireAdmin();
  return renderMarkdown(md.slice(0, 200000), siteUrl()).html;
}

/* ---------- media ---------- */
export async function listMediaAction(kind?: 'image' | 'video') {
  await requireAdmin();
  return listMedia(kind);
}

export async function updateMediaAlt(id: number, alt: string): Promise<Result> {
  await requireAdmin();
  db().prepare('UPDATE media SET alt = ? WHERE id = ?').run(str(alt, 300), id);
  refreshSite();
  return { ok: true };
}

export async function deleteMedia(id: number, force = false): Promise<Result> {
  await requireAdmin();
  const m = getMedia(id);
  if (!m) return { ok: false, error: 'الملف غير موجود.' };
  const used = mediaUsage(id);
  if (used && !force) return { ok: false, error: `هذا الملف مستخدم في ${used} مكان. احذفيه من هناك أولاً، أو أكّدي الحذف.` };
  db().prepare('DELETE FROM media WHERE id = ?').run(id);
  deleteMediaFiles(m.path, m.variants);
  refreshSite();
  return { ok: true };
}

/* ---------- settings ---------- */
export async function saveSettings(d: Record<string, unknown>): Promise<Result> {
  await requireAdmin();
  const up = db().prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  db().transaction(() => {
    for (const k of Object.keys(DEFAULT_SETTINGS)) if (k in d) up.run(k, str(d[k], 1000));
  })();
  refreshSite();
  return { ok: true };
}

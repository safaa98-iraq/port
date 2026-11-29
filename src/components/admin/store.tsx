'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Media, Post, Project, Settings, SiteData } from '@/lib/types';
import { BRANCH, DATA_PATH, GitHub, GitHubError, REPO, type CommitFile } from './github';
import { processImage, VIDEO_TYPES, IMAGE_TYPES, MAX_VIDEO, MAX_IMAGE } from './images';

const TOKEN_KEY = 'bs-admin-token';

type Store = {
  data: SiteData;
  busy: boolean;
  status: string;
  rawUrl: (path: string) => string;
  saveProject: (p: Project) => Promise<void>;
  deleteProject: (id: number) => Promise<void>;
  moveProject: (id: number, dir: -1 | 1) => Promise<void>;
  createProject: () => Promise<number>;
  savePost: (p: Post) => Promise<void>;
  deletePost: (id: number) => Promise<void>;
  createPost: () => Promise<number>;
  upload: (files: File[], onProgress?: (s: string) => void) => Promise<{ items: Media[]; rejected: string[] }>;
  updateMedia: (id: number, alt: string) => Promise<void>;
  deleteMedia: (id: number) => Promise<void>;
  mediaUsage: (id: number) => number;
  saveSettings: (s: Settings) => Promise<void>;
  logout: () => void;
  reload: () => Promise<void>;
  run: { status: string; conclusion: string | null; html_url: string } | null;
};

const Ctx = createContext<Store | null>(null);
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('store missing');
  return s;
};

const now = () => new Date().toISOString();
const nextId = (xs: { id: number }[]) => xs.reduce((m, x) => Math.max(m, x.id), 0) + 1;

export function slugifyClient(s: string) {
  return s
    .replace(/[ً-ٰٟـ]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
function uniqueSlug(list: { id: number; slug: string }[], wanted: string, id: number, fallback: string) {
  const base = slugifyClient(wanted) || `${fallback}-${Date.now().toString(36)}`;
  let slug = base;
  let n = 2;
  while (list.some((x) => x.slug === slug && x.id !== id)) slug = `${base}-${n++}`;
  return slug;
}

function errMsg(e: unknown) {
  if (e instanceof GitHubError) {
    if (e.status === 401) return 'انتهت صلاحية رمز الدخول. سجّلي الدخول من جديد.';
    if (e.status === 409) return e.message;
    if (e.status === 403)
      return 'الرمز لا يملك صلاحية الكتابة. في GitHub عدّلي الرمز: Repository access = port فقط، وContents = Read and write. ثم سجّلي الخروج وادخلي من جديد.';
    return `خطأ من GitHub (${e.status}): ${e.message}`;
  }
  return e instanceof Error ? e.message : String(e);
}

export function AdminProvider({ children, login }: { children: React.ReactNode; login: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<SiteData | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [run, setRun] = useState<Store['run']>(null);
  const sha = useRef<string | null>(null);
  const previews = useRef<Record<string, string>>({});
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const dataRef = useRef<SiteData | null>(null);

  const gh = token ? new GitHub(token) : null;

  const load = useCallback(async (t: string) => {
    const g = new GitHub(t);
    await g.verify();
    const { text, sha: s } = await g.readText(DATA_PATH);
    sha.current = s;
    const parsed = JSON.parse(text);
    dataRef.current = parsed;
    setData(parsed);
  }, []);

  useEffect(() => {
    const t = localStorage.getItem(TOKEN_KEY);
    if (!t) return setReady(true);
    load(t)
      .then(() => setToken(t))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setReady(true));
  }, [load]);

  // poll the deployment status while logged in
  useEffect(() => {
    if (!gh) return;
    let stop = false;
    const tick = async () => {
      const r = await gh.latestRun();
      if (!stop) setRun(r);
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => {
      stop = true;
      clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /** Serialises commits; each writes the full data.json plus extra files. */
  const commit = useCallback(
    (message: string, mutate: (cur: SiteData) => SiteData, files: CommitFile[] = [], deletes: string[] = []) => {
      const job = queue.current.then(async () => {
        if (!gh) throw new Error('غير مسجلة الدخول');
        setBusy(true);
        setStatus('جارٍ الحفظ في GitHub…');
        try {
          const remote = await gh.fileSha(DATA_PATH);
          if (remote && sha.current && remote !== sha.current)
            throw new GitHubError('تغيّر المحتوى من جهاز أو نافذة أخرى. أعيدي تحميل الصفحة ثم كرري التعديل.', 409);
          const next = mutate(dataRef.current!);
          const body = JSON.stringify(next, null, 2) + '\n';
          const blobs = await gh.commit(message, [...files, { path: DATA_PATH, content: body }], deletes);
          sha.current = blobs[DATA_PATH];
          dataRef.current = next;
          setData(next);
          setStatus('حُفظ. سيظهر في الموقع خلال دقيقة أو دقيقتين.');
          setTimeout(() => gh.latestRun().then(setRun), 4000);
        } catch (e) {
          setStatus(errMsg(e));
          throw new Error(errMsg(e));
        } finally {
          setBusy(false);
        }
      });
      queue.current = job.catch(() => {});
      return job;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [token],
  );

  if (!ready) return <div className="login"><p className="muted">جارٍ التحميل…</p></div>;
  if (!token || !data)
    return (
      <LoginCtx.Provider
        value={async (t: string) => {
          await load(t);
          localStorage.setItem(TOKEN_KEY, t);
          setToken(t);
        }}
      >
        {login}
      </LoginCtx.Provider>
    );

  const d = data;
  const store: Store = {
    data: d,
    busy,
    status,
    run,
    rawUrl: (p) => previews.current[p] || `https://raw.githubusercontent.com/${REPO}/${BRANCH}/public/${p.split('/').map(encodeURIComponent).join('/')}`,
    async saveProject(p) {
      await commit(`محتوى: تحديث مشروع «${p.title}»`, (c) => {
        const proj = { ...p, slug: uniqueSlug(c.projects, p.slug || p.title, p.id, 'project'), updated_at: now() };
        return { ...c, projects: c.projects.map((x) => (x.id === p.id ? proj : x)) };
      });
    },
    async deleteProject(id) {
      const p = d.projects.find((x) => x.id === id);
      await commit(`محتوى: حذف مشروع «${p?.title}»`, (c) => ({ ...c, projects: c.projects.filter((x) => x.id !== id) }));
    },
    async moveProject(id, dir) {
      await commit('محتوى: ترتيب المشاريع', (c) => {
        const list = [...c.projects];
        const i = list.findIndex((x) => x.id === id);
        const j = i + dir;
        if (i >= 0 && j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]];
        return { ...c, projects: list };
      });
    },
    async createProject() {
      const id = nextId(d.projects);
      const p: Project = {
        id, slug: uniqueSlug(d.projects, 'مشروع-جديد', id, 'project'), title: 'مشروع جديد', kind: '', summary: '', body: '', client: '', year: '',
        url: '', tags: '', cover_id: null, gallery: [], color1: '#2E6CC4', color2: '#4E8CF0', status: 'draft', featured: true, concept: false,
        seo_title: '', seo_description: '', focus_keyword: '', updated_at: now(),
      };
      await commit('محتوى: مشروع جديد', (c) => ({ ...c, projects: [...c.projects, p] }));
      return id;
    },
    async savePost(p) {
      await commit(`محتوى: تحديث مقال «${p.title}»`, (c) => {
        const post = {
          ...p,
          slug: uniqueSlug(c.posts, p.slug || p.title, p.id, 'post'),
          updated_at: now(),
          published_at: p.status === 'published' && !p.published_at ? now() : p.published_at,
        };
        return { ...c, posts: c.posts.map((x) => (x.id === p.id ? post : x)) };
      });
    },
    async deletePost(id) {
      const p = d.posts.find((x) => x.id === id);
      await commit(`محتوى: حذف مقال «${p?.title}»`, (c) => ({ ...c, posts: c.posts.filter((x) => x.id !== id) }));
    },
    async createPost() {
      const id = nextId(d.posts);
      const p: Post = {
        id, slug: uniqueSlug(d.posts, 'مقال-جديد', id, 'post'), title: 'مقال جديد', excerpt: '', body: '', cover_id: null, tags: '', status: 'draft',
        published_at: null, seo_title: '', seo_description: '', focus_keyword: '', canonical_url: '', noindex: false, updated_at: now(),
      };
      await commit('محتوى: مقال جديد', (c) => ({ ...c, posts: [p, ...c.posts] }));
      return id;
    },
    async upload(files, onProgress) {
      const rejected: string[] = [];
      const items: Media[] = [];
      const out: CommitFile[] = [];
      let id = nextId(dataRef.current!.media);
      const ym = new Date().toISOString().slice(0, 7).replace('-', '/');
      for (const [k, f] of files.entries()) {
        onProgress?.(`تجهيز ${k + 1} من ${files.length}: ${f.name}`);
        const key = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        if (f.type in IMAGE_TYPES) {
          if (f.size > MAX_IMAGE) {
            rejected.push(`${f.name}: أكبر من 25 ميغابايت`);
            continue;
          }
          try {
            const r = await processImage(f);
            const variants = r.variants.map((v) => ({ w: v.w, h: v.h, path: `uploads/${ym}/${key}-${v.w}.${v.ext}` }));
            r.variants.forEach((v, i) => {
              out.push({ path: `public/${variants[i].path}`, content: v.blob });
              previews.current[variants[i].path] = URL.createObjectURL(v.blob);
            });
            const main = variants[variants.length - 1];
            items.push({ id: id++, kind: 'image', path: main.path, name: f.name, mime: r.variants[r.variants.length - 1].mime, size: r.variants.reduce((s, v) => s + v.blob.size, 0), width: r.width, height: r.height, alt: '', variants: r.animated ? [] : variants, created_at: now() });
          } catch {
            rejected.push(`${f.name}: تعذرت قراءة الصورة`);
          }
        } else if (f.type in VIDEO_TYPES) {
          if (f.size > MAX_VIDEO) {
            rejected.push(`${f.name}: أكبر من 95 ميغابايت (حد GitHub). اضغطي الفيديو أولاً.`);
            continue;
          }
          const path = `uploads/${ym}/${key}.${VIDEO_TYPES[f.type]}`;
          const dims = await videoSize(f);
          out.push({ path: `public/${path}`, content: f });
          previews.current[path] = URL.createObjectURL(f);
          items.push({ id: id++, kind: 'video', path, name: f.name, mime: f.type, size: f.size, width: dims.w, height: dims.h, alt: '', variants: [], created_at: now() });
        } else rejected.push(`${f.name}: نوع غير مدعوم`);
      }
      if (items.length) {
        onProgress?.(`رفع ${items.length} ملف إلى GitHub…`);
        await commit(`وسائط: رفع ${items.length} ملف`, (c) => ({ ...c, media: [...items, ...c.media] }), out);
      }
      onProgress?.('');
      return { items, rejected };
    },
    async updateMedia(id, alt) {
      await commit('وسائط: تحديث النص البديل', (c) => ({ ...c, media: c.media.map((m) => (m.id === id ? { ...m, alt } : m)) }));
    },
    mediaUsage(id) {
      const m = d.media.find((x) => x.id === id);
      return (
        d.projects.filter((p) => p.cover_id === id || p.gallery.some((g) => g.media_id === id)).length +
        d.posts.filter((p) => p.cover_id === id || (m && p.body.includes(m.path.replace(/\.[^.]+$/, '')))).length
      );
    },
    async deleteMedia(id) {
      const m = d.media.find((x) => x.id === id);
      if (!m) return;
      const paths = [...new Set([m.path, ...m.variants.map((v) => v.path)])].map((p) => `public/${p}`);
      await commit(
        `وسائط: حذف ${m.name}`,
        (c) => ({
          ...c,
          media: c.media.filter((x) => x.id !== id),
          projects: c.projects.map((p) => ({ ...p, cover_id: p.cover_id === id ? null : p.cover_id, gallery: p.gallery.filter((g) => g.media_id !== id) })),
          posts: c.posts.map((p) => ({ ...p, cover_id: p.cover_id === id ? null : p.cover_id })),
        }),
        [],
        paths,
      );
    },
    async saveSettings(s) {
      await commit('محتوى: تحديث الإعدادات', (c) => ({ ...c, settings: s }));
    },
    logout() {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setData(null);
    },
    async reload() {
      if (token) await load(token);
    },
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export const LoginCtx = createContext<(token: string) => Promise<void>>(async () => {});

function videoSize(f: File): Promise<{ w: number | null; h: number | null }> {
  return new Promise((res) => {
    const v = document.createElement('video');
    const url = URL.createObjectURL(f);
    v.preload = 'metadata';
    v.onloadedmetadata = () => {
      res({ w: v.videoWidth || null, h: v.videoHeight || null });
      URL.revokeObjectURL(url);
    };
    v.onerror = () => res({ w: null, h: null });
    v.src = url;
  });
}

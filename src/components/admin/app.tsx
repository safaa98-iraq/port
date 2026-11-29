'use client';
import { useContext, useState, useTransition } from 'react';
import { analyzeSeo } from '@/lib/seo-check';
import { splitTags, type Post, type Project, type SiteData } from '@/lib/types';
import { wordCount } from '@/lib/text';
import { AdminProvider, LoginCtx, useStore } from './store';
import { REPO } from './github';
import { go, useRoute } from './nav';
import { ScoreRing } from './seo-panel';
import { Thumb } from './media-tools';
import { ProjectEditor } from './project-editor';
import { PostEditor } from './post-editor';
import { MediaLibrary } from './media-library';
import { SettingsForm } from './settings-form';

const NAV = [
  { href: '/', label: 'الرئيسية', icon: '◧' },
  { href: '/projects', label: 'المشاريع', icon: '▦' },
  { href: '/posts', label: 'المدونة', icon: '✎' },
  { href: '/media', label: 'مكتبة الوسائط', icon: '▣' },
  { href: '/settings', label: 'الإعدادات', icon: '⚙' },
];

const media = (d: SiteData, id: number | null) => d.media.find((m) => m.id === id) || null;
export function projectScore(d: SiteData, p: Project) {
  const cover = media(d, p.cover_id);
  const g = p.gallery.map((x) => media(d, x.media_id)).filter(Boolean);
  return analyzeSeo({
    type: 'project', title: p.title, slug: p.slug, seoTitle: p.seo_title, seoDescription: p.seo_description, excerpt: p.summary, body: p.body,
    focusKeyword: p.focus_keyword, hasCover: !!cover, coverAlt: cover?.alt || '', galleryCount: g.length, galleryMissingAlt: g.filter((m) => !m!.alt).length,
  }).score;
}
export function postScore(d: SiteData, p: Post) {
  const cover = media(d, p.cover_id);
  return analyzeSeo({
    type: 'post', title: p.title, slug: p.slug, seoTitle: p.seo_title, seoDescription: p.seo_description, excerpt: p.excerpt, body: p.body,
    focusKeyword: p.focus_keyword, hasCover: !!cover, coverAlt: cover?.alt || '',
  }).score;
}

function Login() {
  const submit = useContext(LoginCtx);
  const [token, setToken] = useState('');
  const [err, setErr] = useState('');
  const [pending, start] = useTransition();
  return (
    <div className="login">
      <div className="login-card wide-card">
        <div className="login-logo">
          <span className="mark"><i /></span>
          <div>
            <b>المربع الأزرق</b>
            <small>لوحة التحكم</small>
          </div>
        </div>
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            setErr('');
            start(async () => {
              try {
                await submit(token.trim());
              } catch (x) {
                setErr(x instanceof Error && x.message ? (x.message.includes('Bad credentials') ? 'الرمز غير صحيح.' : x.message) : 'تعذر الدخول');
              }
            });
          }}
        >
          <label>
            رمز الوصول من GitHub
            <input type="password" dir="ltr" value={token} onChange={(e) => setToken(e.target.value)} placeholder="github_pat_…" required autoComplete="off" />
          </label>
          {err && <p className="err" role="alert">{err}</p>}
          <button className="abtn primary" disabled={pending}>
            {pending ? 'جارٍ التحقق…' : 'دخول'}
          </button>
        </form>
        <details className="howto">
          <summary>كيف أحصل على الرمز؟ (مرة واحدة فقط)</summary>
          <ol>
            <li>
              افتحي{' '}
              <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">
                صفحة إنشاء رمز جديد في GitHub
              </a>
              .
            </li>
            <li>اكتبي اسماً مثل «لوحة الموقع»، واختاري مدة الصلاحية.</li>
            <li>
              في <b>Repository access</b> اختاري <b>Only select repositories</b> ثم المستودع <code dir="ltr">{REPO}</code>.
            </li>
            <li>
              في <b>Permissions</b>: اجعلي <b>Contents</b> على <b>Read and write</b>، و<b>Actions</b> على <b>Read-only</b>.
            </li>
            <li>اضغطي Generate token، وانسخي الرمز والصقيه هنا.</li>
          </ol>
          <p className="muted">الرمز يُحفظ في هذا المتصفح فقط، ولا يُرسل إلا إلى GitHub.</p>
        </details>
      </div>
    </div>
  );
}

function DeployPill() {
  const { busy, status, run } = useStore();
  const building = run && run.status !== 'completed';
  const failed = run && run.status === 'completed' && run.conclusion === 'failure';
  return (
    <div className={`deploy ${busy ? 'busy' : building ? 'building' : failed ? 'failed' : 'ok'}`}>
      <i />
      <span>{busy ? 'جارٍ الحفظ…' : building ? 'الموقع يتحدث الآن…' : failed ? 'فشل تحديث الموقع' : 'الموقع محدّث'}</span>
      {run && (
        <a href={run.html_url} target="_blank" rel="noopener">
          التفاصيل
        </a>
      )}
      {status && !busy && <small>{status}</small>}
    </div>
  );
}

function Dashboard({ siteUrl }: { siteUrl: string }) {
  const { data: d, createPost, createProject } = useStore();
  const [pending, start] = useTransition();
  const rows = [
    ...d.projects.map((p) => ({ key: `p${p.id}`, href: `#/projects/${p.id}`, title: p.title, type: 'مشروع', status: p.status, score: projectScore(d, p) })),
    ...d.posts.map((p) => ({ key: `b${p.id}`, href: `#/posts/${p.id}`, title: p.title, type: 'مقال', status: p.status, score: postScore(d, p) })),
  ].sort((a, b) => a.score - b.score);
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0;
  const noAlt = d.media.filter((m) => m.kind === 'image' && !m.alt).length;
  const pub = (x: { status: string }) => x.status === 'published';
  return (
    <div className="dash">
      <div className="page-head">
        <h1>أهلاً بكِ 👋</h1>
        <div className="ed-actions">
          <button className="abtn" disabled={pending} onClick={() => start(async () => go(`#/projects/${await createProject()}`))}>
            + مشروع جديد
          </button>
          <button className="abtn primary" disabled={pending} onClick={() => start(async () => go(`#/posts/${await createPost()}`))}>
            + مقال جديد
          </button>
        </div>
      </div>
      <div className="stats">
        <a href="#/projects" className="stat"><b>{d.projects.filter(pub).length}</b><span>مشروع منشور</span><small>{d.projects.length - d.projects.filter(pub).length} مسودة</small></a>
        <a href="#/posts" className="stat"><b>{d.posts.filter(pub).length}</b><span>مقال منشور</span><small>{d.posts.length - d.posts.filter(pub).length} مسودة</small></a>
        <a href="#/media" className="stat"><b>{d.media.length}</b><span>ملف وسائط</span><small>{d.media.filter((m) => m.kind === 'video').length} فيديو</small></a>
        <div className="stat seo-stat"><ScoreRing score={avg} size={72} /><span>متوسط درجة السيو</span></div>
      </div>
      {noAlt > 0 && (
        <div className="notice">
          {noAlt} صورة بلا نص بديل. <a href="#/media">أضيفي الوصف من مكتبة الوسائط</a> لتحسين الظهور في بحث الصور.
        </div>
      )}
      <section className="card">
        <h2>صحة السيو — الأضعف أولاً</h2>
        <table className="tbl">
          <thead><tr><th>العنوان</th><th>النوع</th><th>الحالة</th><th>الدرجة</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td><a href={r.href}>{r.title}</a></td>
                <td>{r.type}</td>
                <td><span className={`badge ${r.status}`}>{r.status === 'published' ? 'منشور' : 'مسودة'}</span></td>
                <td><ScoreRing score={r.score} size={40} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>روابط مفيدة لمحركات البحث</h2>
        <ul className="links">
          <li><a href={`${siteUrl}/sitemap.xml`} target="_blank">خريطة الموقع sitemap.xml</a> — أرسليها في Google Search Console</li>
          <li><a href={`${siteUrl}/robots.txt`} target="_blank">robots.txt</a></li>
          <li><a href={`${siteUrl}/blog/feed.xml`} target="_blank">خلاصة RSS للمدونة</a></li>
          <li><a href={`${siteUrl}/llms.txt`} target="_blank">llms.txt</a> — ملخص الموقع لمساعدات الذكاء الاصطناعي</li>
        </ul>
      </section>
    </div>
  );
}

function Projects() {
  const { data: d, createProject, moveProject, busy } = useStore();
  const [pending, start] = useTransition();
  return (
    <div>
      <div className="page-head">
        <h1>المشاريع</h1>
        <button className="abtn primary" disabled={pending} onClick={() => start(async () => go(`#/projects/${await createProject()}`))}>
          + مشروع جديد
        </button>
      </div>
      <p className="muted">الترتيب هنا هو ترتيب الظهور في الموقع.</p>
      <div className="plist">
        {d.projects.map((p, i) => {
          const cover = media(d, p.cover_id);
          return (
            <div className="prow" key={p.id}>
              <div className="prow-thumb" style={{ background: p.color1 }}>{cover ? <Thumb m={cover} /> : null}</div>
              <div className="prow-info">
                <a href={`#/projects/${p.id}`}><b>{p.title}</b></a>
                <small>{p.kind} · {p.gallery.length} وسائط{p.featured ? ' · في الرئيسية' : ''}</small>
              </div>
              <span className={`badge ${p.status}`}>{p.status === 'published' ? 'منشور' : 'مسودة'}</span>
              <ScoreRing score={projectScore(d, p)} size={40} />
              <div className="gal-tools">
                <button className="icon" disabled={i === 0 || busy} onClick={() => moveProject(p.id, -1)} aria-label="لأعلى">↑</button>
                <button className="icon" disabled={i === d.projects.length - 1 || busy} onClick={() => moveProject(p.id, 1)} aria-label="لأسفل">↓</button>
                <a className="abtn" href={`#/projects/${p.id}`}>تحرير</a>
              </div>
            </div>
          );
        })}
        {!d.projects.length && <p className="muted">لا توجد مشاريع بعد.</p>}
      </div>
    </div>
  );
}

function Posts() {
  const { data: d, createPost } = useStore();
  const [pending, start] = useTransition();
  return (
    <div>
      <div className="page-head">
        <h1>المدونة</h1>
        <button className="abtn primary" disabled={pending} onClick={() => start(async () => go(`#/posts/${await createPost()}`))}>
          + مقال جديد
        </button>
      </div>
      <table className="tbl card">
        <thead><tr><th>العنوان</th><th>الوسوم</th><th>الحالة</th><th>التاريخ</th><th>الكلمات</th><th>السيو</th></tr></thead>
        <tbody>
          {d.posts.map((p) => {
            const future = p.status === 'published' && p.published_at && new Date(p.published_at) > new Date();
            return (
              <tr key={p.id}>
                <td><a href={`#/posts/${p.id}`}><b>{p.title}</b></a></td>
                <td>{splitTags(p.tags).join('، ')}</td>
                <td><span className={`badge ${future ? 'scheduled' : p.status}`}>{future ? 'مجدول' : p.status === 'published' ? 'منشور' : 'مسودة'}</span></td>
                <td>{p.published_at ? new Date(p.published_at).toLocaleDateString('ar-IQ') : '—'}</td>
                <td>{wordCount(p.body)}</td>
                <td><ScoreRing size={40} score={postScore(d, p)} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!d.posts.length && <p className="muted">لا توجد مقالات بعد.</p>}
    </div>
  );
}

function Shell({ siteUrl }: { siteUrl: string }) {
  const route = useRoute();
  const { data, logout } = useStore();
  const [, section, id] = route.split('/');
  let page: React.ReactNode;
  if (section === 'projects' && id) {
    const p = data.projects.find((x) => x.id === Number(id));
    page = p ? <ProjectEditor key={p.id} project={p} siteUrl={siteUrl} /> : <p className="muted">المشروع غير موجود.</p>;
  } else if (section === 'posts' && id) {
    const p = data.posts.find((x) => x.id === Number(id));
    page = p ? <PostEditor key={p.id} post={p} siteUrl={siteUrl} /> : <p className="muted">المقال غير موجود.</p>;
  } else if (section === 'projects') page = <Projects />;
  else if (section === 'posts') page = <Posts />;
  else if (section === 'media')
    page = (
      <div>
        <div className="page-head"><h1>مكتبة الوسائط</h1></div>
        <p className="muted">الصور تُصغَّر وتتحول إلى WebP بعدة مقاسات قبل الرفع حتى تُحمَّل بسرعة. اكتبي نصاً بديلاً لكل صورة.</p>
        <MediaLibrary />
      </div>
    );
  else if (section === 'settings')
    page = (
      <div>
        <div className="page-head"><h1>الإعدادات</h1></div>
        <SettingsForm />
      </div>
    );
  else page = <Dashboard siteUrl={siteUrl} />;
  const active = '/' + (section || '');
  return (
    <div className="panel-wrap">
      <aside className="side">
        <a href="#/" className="side-logo">
          <span className="mark"><i /></span>
          <b>لوحة التحكم</b>
        </a>
        <nav className="side-nav">
          {NAV.map((n) => (
            <a key={n.href} href={`#${n.href}`} className={active === n.href ? 'on' : ''}>
              <span aria-hidden="true">{n.icon}</span>
              {n.label}
            </a>
          ))}
        </nav>
        <DeployPill />
        <div className="side-foot">
          <a href={`${siteUrl}/`} target="_blank" rel="noopener">عرض الموقع ↗</a>
          <button className="linkbtn" onClick={logout}>تسجيل الخروج</button>
        </div>
      </aside>
      <main className="content">{page}</main>
    </div>
  );
}

export default function AdminApp({ siteUrl }: { siteUrl: string }) {
  return (
    <AdminProvider login={<Login />}>
      <Shell siteUrl={siteUrl} />
    </AdminProvider>
  );
}

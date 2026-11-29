import Link from 'next/link';
import { listMedia, listPosts, listProjects, siteUrl } from '@/lib/repo';
import { analyzeSeo } from '@/lib/seo-check';
import { ScoreRing } from '@/components/admin/seo-panel';
import { createPost, createProject } from '../actions';

export default function Dashboard() {
  const projects = listProjects();
  const posts = listPosts();
  const media = listMedia();
  const pub = (x: { status: string }) => x.status === 'published';
  const rows = [
    ...projects.map((p) => ({
      key: `p${p.id}`,
      href: `/admin/projects/${p.id}`,
      title: p.title,
      type: 'مشروع',
      status: p.status,
      score: analyzeSeo({
        type: 'project', title: p.title, slug: p.slug, seoTitle: p.seo_title, seoDescription: p.seo_description, excerpt: p.summary,
        body: p.body, focusKeyword: p.focus_keyword, hasCover: !!p.cover, coverAlt: p.cover?.alt || '',
        galleryCount: p.gallery.length, galleryMissingAlt: p.gallery.filter((g) => !g.alt).length,
      }).score,
    })),
    ...posts.map((p) => ({
      key: `b${p.id}`,
      href: `/admin/posts/${p.id}`,
      title: p.title,
      type: 'مقال',
      status: p.status,
      score: analyzeSeo({
        type: 'post', title: p.title, slug: p.slug, seoTitle: p.seo_title, seoDescription: p.seo_description, excerpt: p.excerpt,
        body: p.body, focusKeyword: p.focus_keyword, hasCover: !!p.cover, coverAlt: p.cover?.alt || '',
      }).score,
    })),
  ].sort((a, b) => a.score - b.score);
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.score, 0) / rows.length) : 0;
  const noAlt = media.filter((m) => m.kind === 'image' && !m.alt).length;
  const site = siteUrl();
  return (
    <div className="dash">
      <div className="page-head">
        <h1>أهلاً بكِ 👋</h1>
        <div className="ed-actions">
          <form action={createProject}><button className="abtn">+ مشروع جديد</button></form>
          <form action={createPost}><button className="abtn primary">+ مقال جديد</button></form>
        </div>
      </div>
      <div className="stats">
        <Link href="/admin/projects" className="stat"><b>{projects.filter(pub).length}</b><span>مشروع منشور</span><small>{projects.length - projects.filter(pub).length} مسودة</small></Link>
        <Link href="/admin/posts" className="stat"><b>{posts.filter(pub).length}</b><span>مقال منشور</span><small>{posts.length - posts.filter(pub).length} مسودة</small></Link>
        <Link href="/admin/media" className="stat"><b>{media.length}</b><span>ملف وسائط</span><small>{media.filter((m) => m.kind === 'video').length} فيديو</small></Link>
        <div className="stat seo-stat"><ScoreRing score={avg} size={72} /><span>متوسط درجة السيو</span></div>
      </div>
      {(!site || site.includes('localhost')) && (
        <div className="notice warn">
          لم يُحدد نطاق الموقع بعد. أضيفيه في <Link href="/admin/settings">الإعدادات</Link> حتى تعمل خريطة الموقع وروابط المشاركة بشكل صحيح.
        </div>
      )}
      {noAlt > 0 && (
        <div className="notice">
          {noAlt} صورة بلا نص بديل. <Link href="/admin/media">أضيفي الوصف من مكتبة الوسائط</Link> لتحسين الظهور في بحث الصور.
        </div>
      )}
      <section className="card">
        <h2>صحة السيو — الأضعف أولاً</h2>
        <table className="tbl">
          <thead><tr><th>العنوان</th><th>النوع</th><th>الحالة</th><th>الدرجة</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td><Link href={r.href}>{r.title}</Link></td>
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
          <li><a href="/sitemap.xml" target="_blank">خريطة الموقع sitemap.xml</a> — أرسليها في Google Search Console</li>
          <li><a href="/robots.txt" target="_blank">robots.txt</a></li>
          <li><a href="/blog/feed.xml" target="_blank">خلاصة RSS للمدونة</a></li>
          <li><a href="/llms.txt" target="_blank">llms.txt</a> — ملخص الموقع لمساعدات الذكاء الاصطناعي</li>
        </ul>
      </section>
    </div>
  );
}

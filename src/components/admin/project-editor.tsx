'use client';
import { useState, useTransition } from 'react';
import type { Media, Project } from '@/lib/types';
import { useStore, slugifyClient as slugify } from './store';
import { go } from './nav';
import { MediaPicker, Thumb, Uploader } from './media-tools';
import { SeoPanel } from './seo-panel';
import { MarkdownField } from './markdown-field';

type G = Media & { caption: string };

export function ProjectEditor({ project, siteUrl }: { project: Project; siteUrl: string }) {
  const store = useStore();
  const byId = (id: number | null) => store.data.media.find((m) => m.id === id) || null;
  const [f, setF] = useState({
    title: project.title,
    slug: decodeURIComponent(project.slug),
    kind: project.kind,
    summary: project.summary,
    body: project.body,
    client: project.client,
    year: project.year,
    url: project.url,
    tags: project.tags,
    color1: project.color1,
    color2: project.color2,
    status: project.status,
    featured: !!project.featured,
    concept: !!project.concept,
    seo_title: project.seo_title,
    seo_description: project.seo_description,
    focus_keyword: project.focus_keyword,
  });
  const [cover, setCover] = useState<Media | null>(byId(project.cover_id));
  const [gallery, setGallery] = useState<G[]>(
    project.gallery.map((g) => ({ ...byId(g.media_id)!, caption: g.caption })).filter((g) => g.id),
  );
  const [picker, setPicker] = useState<null | 'cover' | 'gallery'>(null);
  const [msg, setMsg] = useState<{ t: 'ok' | 'err'; s: string } | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));

  function save(status?: 'draft' | 'published') {
    const st = status || f.status;
    if (!f.title.trim()) return setMsg({ t: 'err', s: 'اسم المشروع مطلوب.' });
    const data: Project = {
      ...project,
      ...f,
      title: f.title.trim(),
      url: /^https?:\/\//.test(f.url.trim()) ? f.url.trim() : '',
      status: st,
      cover_id: cover?.id ?? null,
      gallery: gallery.map((m) => ({ media_id: m.id, caption: m.caption })),
    };
    start(async () => {
      try {
        await store.saveProject(data);
        setF((x) => ({ ...x, status: st }));
        setMsg({ t: 'ok', s: st === 'published' ? 'حُفظ ونُشر. يظهر في الموقع خلال دقيقتين.' : 'حُفظ كمسودة' });
      } catch (e) {
        setMsg({ t: 'err', s: e instanceof Error ? e.message : 'تعذر الحفظ' });
      }
      setTimeout(() => setMsg(null), 5000);
    });
  }

  const move = (i: number, d: number) =>
    setGallery((g) => {
      const n = [...g];
      const j = i + d;
      if (j < 0 || j >= n.length) return g;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const slug = f.slug || slugify(f.title);
  return (
    <div className="editor">
      <div className="ed-top">
        <div>
          <span className={`badge ${f.status}`}>{f.status === 'published' ? 'منشور' : 'مسودة'}</span>
          <h1>{f.title || 'مشروع بلا عنوان'}</h1>
        </div>
        <div className="ed-actions">
          {msg && <span className={`toast ${msg.t}`}>{msg.s}</span>}
          {f.status === 'published' && (
            <a className="abtn" href={`${siteUrl}/projects/${encodeURIComponent(slug)}/`} target="_blank" rel="noopener">
              عرض في الموقع ↗
            </a>
          )}
          <button className="abtn" disabled={pending} onClick={() => save('draft')}>
            حفظ كمسودة
          </button>
          <button className="abtn primary" disabled={pending} onClick={() => save('published')}>
            {f.status === 'published' ? 'حفظ التغييرات' : 'نشر'}
          </button>
        </div>
      </div>

      <div className="ed-grid">
        <div className="ed-main">
          <section className="card">
            <h2>المعلومات الأساسية</h2>
            <div className="form">
              <label>
                اسم المشروع
                <input value={f.title} onChange={set('title')} maxLength={200} />
              </label>
              <div className="row2">
                <label>
                  نوع المشروع
                  <input value={f.kind} onChange={set('kind')} placeholder="مثال: متجر إلكتروني" />
                </label>
                <label>
                  الوسوم (افصلي بفاصلة)
                  <input value={f.tags} onChange={set('tags')} placeholder="متاجر، لوحة تحكم" />
                </label>
              </div>
              <label>
                وصف قصير يظهر في البطاقات
                <textarea rows={3} value={f.summary} onChange={set('summary')} maxLength={600} />
              </label>
              <div className="row3">
                <label>
                  العميل
                  <input value={f.client} onChange={set('client')} />
                </label>
                <label>
                  السنة
                  <input value={f.year} onChange={set('year')} inputMode="numeric" />
                </label>
                <label>
                  رابط المشروع
                  <input value={f.url} onChange={set('url')} dir="ltr" placeholder="https://" />
                </label>
              </div>
              <div className="row3">
                <label>
                  اللون الأساسي
                  <input type="color" value={f.color1} onChange={set('color1')} />
                </label>
                <label>
                  اللون الثانوي
                  <input type="color" value={f.color2} onChange={set('color2')} />
                </label>
                <div className="checks-col">
                  <label className="check">
                    <input type="checkbox" checked={f.featured} onChange={set('featured')} /> يظهر في الصفحة الرئيسية
                  </label>
                  <label className="check">
                    <input type="checkbox" checked={f.concept} onChange={set('concept')} /> تصميم مفهوم (ليس لعميل حقيقي)
                  </label>
                </div>
              </div>
            </div>
          </section>

          <section className="card">
            <h2>صورة أو فيديو الغلاف</h2>
            <p className="muted">يظهر داخل إطار المتصفح في البطاقات وأعلى صفحة المشروع. الفيديو يعمل تلقائياً بلا صوت.</p>
            <div className="cover-box">
              {cover ? (
                <div className="cover-prev">
                  <Thumb m={cover} size={960} />
                  <div className="cover-tools">
                    <button className="abtn" onClick={() => setPicker('cover')}>
                      تغيير
                    </button>
                    <button className="abtn danger" onClick={() => setCover(null)}>
                      إزالة
                    </button>
                  </div>
                </div>
              ) : (
                <button className="empty-slot" onClick={() => setPicker('cover')}>
                  + اختاري الغلاف
                </button>
              )}
            </div>
          </section>

          <section className="card">
            <h2>معرض المشروع ({gallery.length})</h2>
            <p className="muted">لقطات الشاشة وتسجيلات الفيديو. رتّبيها بالأسهم، واكتبي وصفاً لكل واحدة، ثم اضغطي حفظ.</p>
            <Uploader onUploaded={(items) => setGallery((g) => [...g, ...items.map((m) => ({ ...m, caption: '' }))])} />
            <button className="abtn" onClick={() => setPicker('gallery')}>
              + إضافة من المكتبة
            </button>
            <ul className="gal-list">
              {gallery.map((m, i) => (
                <li key={m.id}>
                  <Thumb m={m} />
                  <div className="gal-fields">
                    <input
                      placeholder="وصف يظهر تحت الصورة (اختياري)"
                      value={m.caption}
                      onChange={(e) => setGallery((g) => g.map((x) => (x.id === m.id ? { ...x, caption: e.target.value } : x)))}
                    />
                    {!m.alt && <small className="warn-txt">بلا نص بديل — أضيفيه من مكتبة الوسائط</small>}
                  </div>
                  <div className="gal-tools">
                    <button className="icon" onClick={() => move(i, -1)} aria-label="لأعلى">
                      ↑
                    </button>
                    <button className="icon" onClick={() => move(i, 1)} aria-label="لأسفل">
                      ↓
                    </button>
                    {m.kind === 'image' && (
                      <button className="icon" onClick={() => setCover(m)} title="اجعليها الغلاف">
                        ★
                      </button>
                    )}
                    <button className="icon danger" onClick={() => setGallery((g) => g.filter((x) => x.id !== m.id))} aria-label="إزالة من المعرض">
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2>قصة المشروع (اختياري)</h2>
            <p className="muted">المشكلة، والحل، والنتيجة. تظهر في صفحة المشروع وتساعد في الظهور في البحث.</p>
            <MarkdownField value={f.body} onChange={(v) => setF((x) => ({ ...x, body: v }))} rows={12} />
          </section>
        </div>

        <aside className="ed-side">
          <section className="card">
            <h2>الرابط والسيو</h2>
            <div className="form">
              <label>
                رابط الصفحة
                <div className="slug">
                  <span dir="ltr">/projects/</span>
                  <input value={f.slug} onChange={set('slug')} placeholder={slugify(f.title)} />
                </div>
              </label>
              <label>
                الكلمة المفتاحية
                <input value={f.focus_keyword} onChange={set('focus_keyword')} placeholder="مثال: تصميم متجر إلكتروني" />
              </label>
              <label>
                عنوان SEO <small>{(f.seo_title || f.title).length}/60</small>
                <input value={f.seo_title} onChange={set('seo_title')} placeholder={f.title} />
              </label>
              <label>
                وصف SEO <small>{(f.seo_description || f.summary).length}/160</small>
                <textarea rows={3} value={f.seo_description} onChange={set('seo_description')} placeholder={f.summary} />
              </label>
            </div>
          </section>
          <SeoPanel
            siteUrl={siteUrl}
            path={`/projects/${slug}`}
            input={{
              type: 'project',
              title: f.title,
              slug,
              seoTitle: f.seo_title,
              seoDescription: f.seo_description,
              excerpt: f.summary,
              body: f.body,
              focusKeyword: f.focus_keyword,
              hasCover: !!cover,
              coverAlt: cover?.alt || '',
              galleryCount: gallery.length,
              galleryMissingAlt: gallery.filter((g) => !g.alt).length,
            }}
          />
          <button
            className="abtn danger wide"
            disabled={pending}
            onClick={() => {
              if (!confirm('حذف المشروع نهائياً؟ الصور تبقى في المكتبة.')) return;
              start(async () => {
                await store.deleteProject(project.id);
                go('#/projects');
              });
            }}
          >
            حذف المشروع
          </button>
        </aside>
      </div>

      <MediaPicker
        open={picker !== null}
        kind={undefined}
        onClose={() => setPicker(null)}
        onPick={(m) => {
          if (picker === 'cover') setCover(m);
          else setGallery((g) => (g.some((x) => x.id === m.id) ? g : [...g, { ...m, caption: '' }]));
        }}
      />
    </div>
  );
}

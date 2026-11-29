'use client';
import { useState, useTransition } from 'react';
import type { Media, Post } from '@/lib/types';
import { wordCount, readingMinutes } from '@/lib/text';
import { useStore, slugifyClient as slugify } from './store';
import { go } from './nav';
import { MediaPicker, Thumb } from './media-tools';
import { SeoPanel } from './seo-panel';
import { MarkdownField } from './markdown-field';

function toLocalInput(iso: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(+d)) return '';
  const off = d.getTimezoneOffset() * 60000;
  return new Date(+d - off).toISOString().slice(0, 16);
}

export function PostEditor({ post, siteUrl }: { post: Post; siteUrl: string }) {
  const store = useStore();
  const [f, setF] = useState({
    title: post.title,
    slug: decodeURIComponent(post.slug),
    excerpt: post.excerpt,
    body: post.body,
    tags: post.tags,
    status: post.status,
    published_at: toLocalInput(post.published_at),
    seo_title: post.seo_title,
    seo_description: post.seo_description,
    focus_keyword: post.focus_keyword,
    canonical_url: post.canonical_url,
    noindex: !!post.noindex,
  });
  const [cover, setCover] = useState<Media | null>(store.data.media.find((m) => m.id === post.cover_id) || null);
  const [picker, setPicker] = useState(false);
  const [msg, setMsg] = useState<{ t: 'ok' | 'err'; s: string } | null>(null);
  const [pending, start] = useTransition();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((x) => ({ ...x, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));

  function save(status?: 'draft' | 'published') {
    const st = status || f.status;
    if (!f.title.trim()) return setMsg({ t: 'err', s: 'عنوان المقال مطلوب.' });
    const data: Post = {
      ...post,
      ...f,
      title: f.title.trim(),
      status: st,
      published_at: f.published_at ? new Date(f.published_at).toISOString() : null,
      canonical_url: /^https?:\/\//.test(f.canonical_url.trim()) ? f.canonical_url.trim() : '',
      cover_id: cover?.id ?? null,
    };
    start(async () => {
      try {
        await store.savePost(data);
        setF((x) => ({ ...x, status: st }));
        const future = st === 'published' && f.published_at && new Date(f.published_at) > new Date();
        setMsg({
          t: 'ok',
          s: st === 'published' ? (future ? 'حُفظ. سيظهر بعد موعده عند التحديث اليومي للموقع.' : 'حُفظ ونُشر. يظهر في الموقع خلال دقيقتين.') : 'حُفظ كمسودة',
        });
      } catch (e) {
        setMsg({ t: 'err', s: e instanceof Error ? e.message : 'تعذر الحفظ' });
      }
      setTimeout(() => setMsg(null), 5000);
    });
  }

  const slug = f.slug || slugify(f.title);
  const words = wordCount(f.body);
  return (
    <div className="editor">
      <div className="ed-top">
        <div>
          <span className={`badge ${f.status}`}>{f.status === 'published' ? 'منشور' : 'مسودة'}</span>
          <h1>{f.title || 'مقال بلا عنوان'}</h1>
        </div>
        <div className="ed-actions">
          {msg && <span className={`toast ${msg.t}`}>{msg.s}</span>}
          {f.status === 'published' && (
            <a className="abtn" href={`${siteUrl}/blog/${encodeURIComponent(slug)}/`} target="_blank" rel="noopener">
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
            <div className="form">
              <label>
                عنوان المقال
                <input className="big-input" value={f.title} onChange={set('title')} maxLength={200} />
              </label>
              <label>
                مقدمة قصيرة تظهر في البطاقات وأعلى المقال
                <textarea rows={3} value={f.excerpt} onChange={set('excerpt')} maxLength={500} />
              </label>
            </div>
          </section>
          <section className="card">
            <div className="md-head">
              <h2>نص المقال</h2>
              <small className="muted">
                {words} كلمة · {readingMinutes(f.body)} دقائق قراءة
              </small>
            </div>
            <MarkdownField value={f.body} onChange={(v) => setF((x) => ({ ...x, body: v }))} rows={26} />
          </section>
        </div>
        <aside className="ed-side">
          <section className="card">
            <h2>النشر</h2>
            <div className="form">
              <label>
                تاريخ النشر <small>اتركيه فارغاً للنشر الآن، أو حددي موعداً لاحقاً (الموقع يتحدث يومياً)</small>
                <input type="datetime-local" value={f.published_at} onChange={set('published_at')} />
              </label>
              <label>
                الوسوم (افصلي بفاصلة)
                <input value={f.tags} onChange={set('tags')} placeholder="متاجر إلكترونية، تسويق" />
              </label>
              <div>
                <span className="lbl">صورة الغلاف</span>
                {cover ? (
                  <div className="cover-prev small">
                    <Thumb m={cover} />
                    <div className="cover-tools">
                      <button className="abtn" onClick={() => setPicker(true)}>
                        تغيير
                      </button>
                      <button className="abtn danger" onClick={() => setCover(null)}>
                        إزالة
                      </button>
                    </div>
                  </div>
                ) : (
                  <button className="empty-slot" onClick={() => setPicker(true)}>
                    + اختاري صورة الغلاف
                  </button>
                )}
              </div>
            </div>
          </section>
          <section className="card">
            <h2>الرابط والسيو</h2>
            <div className="form">
              <label>
                رابط المقال
                <div className="slug">
                  <span dir="ltr">/blog/</span>
                  <input value={f.slug} onChange={set('slug')} placeholder={slugify(f.title)} />
                </div>
              </label>
              <label>
                الكلمة المفتاحية
                <input value={f.focus_keyword} onChange={set('focus_keyword')} placeholder="العبارة التي تريدين الظهور بها" />
              </label>
              <label>
                عنوان SEO <small>{(f.seo_title || f.title).length}/60</small>
                <input value={f.seo_title} onChange={set('seo_title')} placeholder={f.title} />
              </label>
              <label>
                وصف SEO <small>{(f.seo_description || f.excerpt).length}/160</small>
                <textarea rows={3} value={f.seo_description} onChange={set('seo_description')} placeholder={f.excerpt} />
              </label>
              <details>
                <summary>إعدادات متقدمة</summary>
                <label>
                  الرابط الأصلي (Canonical) — فقط إذا نُشر المقال في مكان آخر أولاً
                  <input value={f.canonical_url} onChange={set('canonical_url')} dir="ltr" placeholder="https://" />
                </label>
                <label className="check">
                  <input type="checkbox" checked={f.noindex} onChange={set('noindex')} /> إخفاء المقال من محركات البحث
                </label>
              </details>
            </div>
          </section>
          <SeoPanel
            siteUrl={siteUrl}
            path={`/blog/${slug}`}
            input={{
              type: 'post',
              title: f.title,
              slug,
              seoTitle: f.seo_title,
              seoDescription: f.seo_description,
              excerpt: f.excerpt,
              body: f.body,
              focusKeyword: f.focus_keyword,
              hasCover: !!cover,
              coverAlt: cover?.alt || '',
            }}
          />
          <button
            className="abtn danger wide"
            disabled={pending}
            onClick={() => {
              if (!confirm('حذف المقال نهائياً؟')) return;
              start(async () => {
                await store.deletePost(post.id);
                go('#/posts');
              });
            }}
          >
            حذف المقال
          </button>
        </aside>
      </div>
      <MediaPicker open={picker} kind="image" onClose={() => setPicker(false)} onPick={(m) => setCover(m)} />
    </div>
  );
}

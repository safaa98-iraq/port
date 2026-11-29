import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { PostCard } from '@/components/post-card';
import { AnyMedia } from '@/components/media';
import { getPostBySlug, getSettings, relatedPosts, siteUrl, splitTags } from '@/lib/repo';
import { renderMarkdown } from '@/lib/markdown';
import { pageMetadata, abs, JsonLd, ogImage } from '@/lib/seo';
import { effectiveDescription, effectiveTitle } from '@/lib/seo-check';
import { formatDate, isoDate, readingMinutes, wordCount } from '@/lib/text';
import { getAdmin } from '@/lib/auth';

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const admin = await getAdmin();
  return getPostBySlug(decodeURIComponent(slug), !admin);
}

export async function generateMetadata({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) return {};
  return pageMetadata({
    title: effectiveTitle({ seoTitle: p.seo_title, title: p.title }),
    description: effectiveDescription({ seoDescription: p.seo_description, excerpt: p.excerpt, body: p.body }),
    path: `/blog/${p.slug}`,
    image: p.cover,
    type: 'article',
    publishedTime: isoDate(p.published_at),
    modifiedTime: isoDate(p.updated_at),
    tags: splitTags(p.tags),
    canonical: p.canonical_url || undefined,
    noindex: !!p.noindex || p.status !== 'published',
  });
}

export default async function PostPage({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) notFound();
  const s = getSettings();
  const { html, headings } = renderMarkdown(p.body, siteUrl());
  const related = relatedPosts(p);
  const url = abs(`/blog/${p.slug}`);
  const share = encodeURIComponent(url);
  return (
    <>
      {p.status !== 'published' && <div className="draft-bar">مسودة — تراها أنت فقط لأنك مسجلة الدخول</div>}
      <article className="post">
        <div className="page-hero post-hero">
          <div className="wrap narrow">
            <Breadcrumbs
              items={[
                { name: 'الرئيسية', path: '/' },
                { name: 'المدونة', path: '/blog' },
                { name: p.title, path: `/blog/${p.slug}` },
              ]}
            />
            <div className="post-meta reveal">
              {splitTags(p.tags).map((t) => (
                <Link key={t} className="chip" href={`/blog?tag=${encodeURIComponent(t)}`}>
                  {t}
                </Link>
              ))}
            </div>
            <h1 className="post-title">{p.title}</h1>
            {p.excerpt && <p className="lead">{p.excerpt}</p>}
            <div className="post-byline">
              <span>{s.site_name}</span>
              {p.published_at && <time dateTime={isoDate(p.published_at)}>{formatDate(p.published_at)}</time>}
              <span>{readingMinutes(p.body)} دقائق قراءة</span>
            </div>
          </div>
        </div>
        {p.cover && (
          <div className="wrap post-cover reveal">
            <AnyMedia m={p.cover} sizes="(max-width: 1100px) 100vw, 1100px" priority />
          </div>
        )}
        <div className="wrap post-body">
          {headings.length > 2 && (
            <aside className="toc" aria-label="محتويات المقال">
              <b>في هذا المقال</b>
              <ol>
                {headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? 'sub' : ''}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ol>
            </aside>
          )}
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
        <div className="wrap narrow post-foot">
          <div className="share">
            <span>شارك المقال:</span>
            <a href={`https://wa.me/?text=${share}`} target="_blank" rel="noopener">
              واتساب
            </a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${share}`} target="_blank" rel="noopener">
              فيسبوك
            </a>
            <a href={`https://x.com/intent/post?url=${share}&text=${encodeURIComponent(p.title)}`} target="_blank" rel="noopener">
              X
            </a>
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${share}`} target="_blank" rel="noopener">
              لينكدإن
            </a>
          </div>
          <div className="cta-box">
            <div>
              <h2>تحتاج متجراً أو موقعاً أو نظاماً؟</h2>
              <p>أرسل لنا فكرتك، ونحدد موعداً لمناقشتها.</p>
            </div>
            <Link className="btn mag" href="/#contact">
              ابدأ مشروعك <span className="ar">←</span>
            </Link>
          </div>
        </div>
      </article>
      {related.length > 0 && (
        <section className="wrap related" aria-labelledby="rel-title">
          <h2 id="rel-title" className="sub-title">
            مقالات ذات صلة
          </h2>
          <div className="bgrid">
            {related.map((r) => (
              <PostCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          mainEntityOfPage: { '@type': 'WebPage', '@id': url },
          headline: p.title,
          description: effectiveDescription({ seoDescription: p.seo_description, excerpt: p.excerpt, body: p.body }),
          image: ogImage(p.cover).map((i) => i.url),
          datePublished: isoDate(p.published_at),
          dateModified: isoDate(p.updated_at),
          inLanguage: 'ar',
          wordCount: wordCount(p.body),
          keywords: splitTags(p.tags).join(', ') || undefined,
          author: { '@type': 'Organization', name: s.site_name, url: abs('/') },
          publisher: { '@id': abs('/#organization') },
        }}
      />
    </>
  );
}

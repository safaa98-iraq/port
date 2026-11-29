import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { Browser } from '@/components/project-card';
import { Gallery } from '@/components/gallery';
import { getProjectBySlug, listProjects, splitTags, siteUrl, getSettings } from '@/lib/repo';
import { renderMarkdown } from '@/lib/markdown';
import { pageMetadata, abs, JsonLd, ogImage } from '@/lib/seo';
import { effectiveDescription, effectiveTitle } from '@/lib/seo-check';
import { isoDate } from '@/lib/text';
import { getAdmin } from '@/lib/auth';

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const admin = await getAdmin();
  return getProjectBySlug(decodeURIComponent(slug), !admin);
}

export async function generateMetadata({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) return {};
  return pageMetadata({
    title: effectiveTitle({ seoTitle: p.seo_title, title: p.title }),
    description: effectiveDescription({ seoDescription: p.seo_description, excerpt: p.summary, body: p.body }),
    path: `/projects/${p.slug}`,
    image: p.cover?.kind === 'image' ? p.cover : p.gallery.find((g) => g.kind === 'image'),
    noindex: p.status !== 'published',
  });
}

export default async function ProjectPage({ params }: Props) {
  const p = await load((await params).slug);
  if (!p) notFound();
  const s = getSettings();
  const { html } = renderMarkdown(p.body, siteUrl());
  const all = listProjects({ published: true });
  const idx = all.findIndex((x) => x.id === p.id);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;
  const host = p.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <>
      {p.status !== 'published' && <div className="draft-bar">مسودة — تراها أنت فقط لأنك مسجلة الدخول</div>}
      <section className="page-hero project-hero" style={{ ['--c1' as string]: p.color1, ['--c2' as string]: p.color2 }}>
        <div className="wrap">
          <Breadcrumbs
            items={[
              { name: 'الرئيسية', path: '/' },
              { name: 'أعمالنا', path: '/projects' },
              { name: p.title, path: `/projects/${p.slug}` },
            ]}
          />
          <span className="kicker">{p.kind}</span>
          <h1 className="split-l">
            <span className="ln">
              <span>{p.title}</span>
            </span>
          </h1>
          <p className="lead reveal">{p.summary}</p>
          <dl className="facts reveal">
            {p.client && (
              <div>
                <dt>العميل</dt>
                <dd>{p.client}</dd>
              </div>
            )}
            {p.year && (
              <div>
                <dt>السنة</dt>
                <dd>{p.year}</dd>
              </div>
            )}
            {splitTags(p.tags).length > 0 && (
              <div>
                <dt>المجال</dt>
                <dd>{splitTags(p.tags).join(' · ')}</dd>
              </div>
            )}
            {p.url && (
              <div>
                <dt>الرابط</dt>
                <dd>
                  <a href={p.url} target="_blank" rel="noopener">
                    {host} ↗
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </section>
      <section className="wrap project-cover reveal">
        <div className="w-shot" style={{ ['--c1' as string]: p.color1, ['--c2' as string]: p.color2 }}>
          <div className="bgw" />
          {p.concept ? <span className="w-badge">تصميم مفهوم</span> : null}
          <Browser p={p} priority />
        </div>
      </section>
      {html.trim() && (
        <section className="wrap narrow">
          <div className="prose reveal" dangerouslySetInnerHTML={{ __html: html }} />
        </section>
      )}
      {p.gallery.length > 0 && (
        <section className="wrap project-gallery" aria-labelledby="g-title">
          <h2 id="g-title" className="sub-title">
            من داخل المشروع
          </h2>
          <Gallery items={p.gallery} title={p.title} />
        </section>
      )}
      <section className="wrap cta-box reveal">
        <div>
          <h2>تريد مشروعاً مثل {p.title}؟</h2>
          <p>أرسل لنا فكرتك، ونحدد موعداً لمناقشتها.</p>
        </div>
        <Link className="btn mag" href="/#contact">
          ابدأ مشروعك <span className="ar">←</span>
        </Link>
      </section>
      {next && (
        <Link className="next-project wrap" href={`/projects/${next.slug}`}>
          <span>المشروع التالي</span>
          <b>{next.title} ←</b>
        </Link>
      )}
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: p.title,
          headline: effectiveTitle({ seoTitle: p.seo_title, title: p.title }),
          description: effectiveDescription({ seoDescription: p.seo_description, excerpt: p.summary, body: p.body }),
          url: abs(`/projects/${p.slug}`),
          image: ogImage(p.cover?.kind === 'image' ? p.cover : null).map((i) => i.url),
          inLanguage: 'ar',
          keywords: splitTags(p.tags).join(', ') || undefined,
          dateModified: isoDate(p.updated_at),
          creator: { '@id': abs('/#organization') },
          publisher: { '@type': 'Organization', name: s.site_name },
          sameAs: p.url || undefined,
        }}
      />
    </>
  );
}

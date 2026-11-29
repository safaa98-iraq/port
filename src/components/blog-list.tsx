import Link from 'next/link';
import { PostCard } from '@/components/post-card';
import { Art } from '@/components/art';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { allTags, getSettings, listPosts } from '@/lib/content';
import { pageMetadata, abs, JsonLd } from '@/lib/seo';

export const PER_PAGE = 9;
export const pageHref = (n: number) => (n > 1 ? `/blog/page/${n}/` : '/blog/');
export const tagHref = (t: string) => `/blog/tag/${encodeURIComponent(t)}/`;

export function blogMetadata(o: { tag?: string; page?: number }) {
  const s = getSettings();
  const n = o.page || 1;
  return pageMetadata({
    title: o.tag ? `مقالات عن ${o.tag}` : `المدونة: مقالات عن المتاجر الإلكترونية والمواقع والأنظمة${n > 1 ? ` — صفحة ${n}` : ''}`,
    description: o.tag
      ? `كل مقالات مدونة ${s.site_name} عن ${o.tag}.`
      : `مقالات عملية من ${s.site_name} عن بناء المتاجر الإلكترونية ومواقع الشركات وأنظمة الإدارة وتحسين الظهور في محركات البحث.`,
    path: o.tag ? tagHref(o.tag) : pageHref(n),
  });
}

export function BlogList({ tag, page = 1 }: { tag?: string; page?: number }) {
  const all = listPosts({ tag });
  const pages = tag ? 1 : Math.max(1, Math.ceil(all.length / PER_PAGE));
  const posts = tag ? all : all.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const tags = allTags();
  const crumbs = [
    { name: 'الرئيسية', path: '/' },
    { name: 'المدونة', path: '/blog/' },
    ...(tag ? [{ name: tag, path: tagHref(tag) }] : page > 1 ? [{ name: `صفحة ${page}`, path: pageHref(page) }] : []),
  ];
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs items={crumbs} />
          <h1 className="split-l">
            <span className="ln">
              <span>{tag ? `#${tag}` : 'المدونة'}</span>
            </span>
          </h1>
          <p className="lead reveal">مقالات عملية عن المتاجر الإلكترونية والمواقع والأنظمة، وكيف تجعل مشروعك يظهر في البحث.</p>
          {tags.length > 0 && (
            <nav className="tag-row reveal" aria-label="التصنيفات">
              <Link href="/blog/" className={!tag ? 'on' : ''}>
                الكل
              </Link>
              {tags.map(([t, c]) => (
                <Link key={t} href={tagHref(t)} className={t === tag ? 'on' : ''}>
                  {t} <small>{c}</small>
                </Link>
              ))}
            </nav>
          )}
        </div>
        <Art name="magnifier" className="ph-art a1" eager />
        <Art name="chat" className="ph-art a2" eager />
      </section>
      <section className="wrap">
        {posts.length ? (
          <div className="bgrid">
            {posts.map((p, i) => (
              <PostCard key={p.id} p={p} priority={i < 3} />
            ))}
          </div>
        ) : (
          <p className="empty">لا توجد مقالات منشورة بعد.</p>
        )}
        {pages > 1 && (
          <nav className="pager" aria-label="الصفحات">
            {page > 1 && (
              <Link rel="prev" href={pageHref(page - 1)}>
                → السابق
              </Link>
            )}
            <span>
              صفحة {page} من {pages}
            </span>
            {page < pages && (
              <Link rel="next" href={pageHref(page + 1)}>
                التالي ←
              </Link>
            )}
          </nav>
        )}
      </section>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: `مدونة ${getSettings().site_name}`,
          url: abs('/blog/'),
          inLanguage: 'ar',
          blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: abs(`/blog/${p.slug}/`) })),
        }}
      />
    </>
  );
}

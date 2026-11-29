import Link from 'next/link';
import { PostCard } from '@/components/post-card';
import { Art } from '@/components/art';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { allTags, countPosts, getSettings, listPosts } from '@/lib/repo';
import { pageMetadata, abs, JsonLd } from '@/lib/seo';

const PER_PAGE = 9;
type Props = { searchParams: Promise<{ tag?: string; page?: string }> };

function href(tag?: string, page?: number) {
  const q = new URLSearchParams();
  if (tag) q.set('tag', tag);
  if (page && page > 1) q.set('page', String(page));
  const s = q.toString();
  return '/blog' + (s ? `?${s}` : '');
}

export async function generateMetadata({ searchParams }: Props) {
  const { tag, page } = await searchParams;
  const s = getSettings();
  const n = Math.max(1, Number(page) || 1);
  return pageMetadata({
    title: tag ? `مقالات عن ${tag}` : `المدونة: مقالات عن المتاجر الإلكترونية والمواقع والأنظمة${n > 1 ? ` — صفحة ${n}` : ''}`,
    description: tag
      ? `كل مقالات مدونة ${s.site_name} عن ${tag}.`
      : `مقالات عملية من ${s.site_name} عن بناء المتاجر الإلكترونية ومواقع الشركات وأنظمة الإدارة وتحسين الظهور في محركات البحث.`,
    path: href(tag, n),
  });
}

export default async function BlogPage({ searchParams }: Props) {
  const { tag, page } = await searchParams;
  const n = Math.max(1, Number(page) || 1);
  const total = countPosts({ published: true, tag });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const posts = listPosts({ published: true, tag, limit: PER_PAGE, offset: (n - 1) * PER_PAGE });
  const tags = allTags();
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <Breadcrumbs items={[{ name: 'الرئيسية', path: '/' }, { name: 'المدونة', path: '/blog' }]} />
          <h1 className="split-l">
            <span className="ln">
              <span>{tag ? `#${tag}` : 'المدونة'}</span>
            </span>
          </h1>
          <p className="lead reveal">مقالات عملية عن المتاجر الإلكترونية والمواقع والأنظمة، وكيف تجعل مشروعك يظهر في البحث.</p>
          {tags.length > 0 && (
            <nav className="tag-row reveal" aria-label="التصنيفات">
              <Link href="/blog" className={!tag ? 'on' : ''}>
                الكل
              </Link>
              {tags.map(([t, c]) => (
                <Link key={t} href={href(t)} className={t === tag ? 'on' : ''}>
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
            {n > 1 && (
              <Link rel="prev" href={href(tag, n - 1)}>
                → السابق
              </Link>
            )}
            <span>
              صفحة {n} من {pages}
            </span>
            {n < pages && (
              <Link rel="next" href={href(tag, n + 1)}>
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
          url: abs('/blog'),
          inLanguage: 'ar',
          blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: abs(`/blog/${p.slug}`) })),
        }}
      />
    </>
  );
}

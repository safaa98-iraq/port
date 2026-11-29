import 'server-only';
import type { Metadata } from 'next';
import { getSettings, siteUrl, type Media } from './content';
import { bestVariant } from './media-url';

/** Absolute URL for a site path such as "/blog/x" (base path is part of siteUrl). */
export function abs(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return siteUrl() + (path.startsWith('/') ? path : '/' + path);
}
/** Absolute URL for a file under public/, e.g. "uploads/2026/11/a.webp". */
export const mediaAbs = (p: string) => siteUrl() + '/' + p.split('/').map(encodeURIComponent).join('/');

export function ogImage(m: Media | null | undefined) {
  if (m && m.kind === 'image') {
    const v = bestVariant(m, 1600);
    return [{ url: mediaAbs(v?.path || m.path), width: v?.w || m.width || undefined, height: v?.h || m.height || undefined, alt: m.alt || undefined }];
  }
  return [{ url: abs('/og.png'), width: 1200, height: 630, alt: getSettings().site_name }];
}

export function pageMetadata(o: {
  title: string;
  description: string;
  path: string;
  image?: Media | null;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  canonical?: string;
  noindex?: boolean;
  absoluteTitle?: boolean;
}): Metadata {
  const s = getSettings();
  const images = ogImage(o.image);
  return {
    title: o.absoluteTitle ? { absolute: o.title } : o.title,
    description: o.description,
    alternates: { canonical: o.canonical || abs(o.path) },
    robots: o.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: o.type || 'website',
      locale: 'ar_IQ',
      siteName: s.site_name,
      title: o.title,
      description: o.description,
      url: abs(o.path),
      images,
      ...(o.type === 'article'
        ? { publishedTime: o.publishedTime, modifiedTime: o.modifiedTime, tags: o.tags }
        : {}),
    },
    twitter: { card: 'summary_large_image', title: o.title, description: o.description, images: images.map((i) => i.url) },
  };
}

export function organizationLd() {
  const s = getSettings();
  const sameAs = [s.instagram].filter((u) => /^https?:\/\//.test(u));
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': abs('/#organization'),
    name: `${s.site_name} ${s.site_tagline}`.trim(),
    alternateName: s.site_name,
    url: abs('/'),
    logo: abs('/logo.png'),
    image: abs('/og.png'),
    description: s.site_description,
    foundingDate: s.founded || undefined,
    areaServed: s.city || undefined,
    email: s.email || undefined,
    telephone: s.phone || undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    knowsAbout: ['تصميم المواقع', 'تطوير المتاجر الإلكترونية', 'أنظمة الإدارة', 'لوحات التحكم', 'تحسين محركات البحث'],
  };
}

export function websiteLd() {
  const s = getSettings();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': abs('/#website'),
    url: abs('/'),
    name: s.site_name,
    inLanguage: 'ar',
    publisher: { '@id': abs('/#organization') },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

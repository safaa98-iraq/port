import type { Metadata } from 'next';
import { profile } from '@/data/profile';
import { copy } from '@/data/copy';
import { localized, type Language, type Project } from '@/data/types';

export function pageMetadata(language: Language, project?: Project): Metadata {
  const prefix = language === 'ar' ? '/ar' : profile.defaultLanguage === 'en' ? '' : '/en';
  const path = project ? `/projects/${project.slug}/` : '/';
  const title = project ? `${project.title} — ${localized(profile.name, language)}` : `${localized(profile.name, language)} — ${localized(profile.title, language)}`;
  const description = project ? localized(project.summary, language) : localized(copy.seoDescription, language);
  return {
    metadataBase: new URL(profile.siteUrl),
    title, description,
    alternates: { canonical: `${prefix}${path}`, languages: { en: path, ar: `/ar${path}` } },
    openGraph: { title, description, url: `${prefix}${path}`, siteName: localized(profile.name, language), type: 'website', locale: language === 'ar' ? 'ar_IQ' : 'en_US', images: [{ url: '/images/decor/laila-og.png', width: 1200, height: 630, alt: title }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/images/decor/laila-og.png'] },
    robots: project?.status === 'draft' ? { index: false, follow: false } : { index: true, follow: true },
  };
}

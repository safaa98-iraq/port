import type { Project, Localized } from './types';

export const categories: Record<string, Localized> = {
  'web-applications': { en: 'Web Applications', ar: 'تطبيقات الويب' },
  'e-commerce': { en: 'E-commerce', ar: 'التجارة الإلكترونية' },
  educational: { en: 'Educational Platforms', ar: 'المنصات التعليمية' },
  business: { en: 'Business Websites', ar: 'مواقع الأعمال' },
  dashboards: { en: 'Dashboards', ar: 'لوحات التحكم' },
};

// These are drafts, NOT published work. No screenshots or unconfirmed claims.
export const projects: Project[] = [
  {
    id: 'bazaar', slug: 'bazaar', title: 'Bazaar', category: 'e-commerce',
    summary: { en: 'A platform for creating online stores.', ar: 'منصة لإنشاء المتاجر الإلكترونية.' },
    technologies: [], gallery: [], features: [], layout: 'browser', background: 'light',
    featured: true, order: 1, status: 'draft',
  },
  {
    id: 'sheet-academy', slug: 'sheet-academy', title: 'Sheet Academy', category: 'educational',
    summary: { en: 'An educational platform.', ar: 'منصة تعليمية.' },
    technologies: [], gallery: [], features: [], layout: 'mobile-grid', background: 'dark',
    featured: true, order: 2, status: 'draft',
  },
  {
    id: 'meso-travels', slug: 'meso-travels', title: 'Meso Travels', category: 'business',
    summary: { en: 'A travel and tourism website.', ar: 'موقع للسفر والسياحة.' },
    technologies: [], gallery: [], features: [], layout: 'split', background: 'yellow',
    featured: true, order: 3, status: 'draft',
  },
];

export function visibleProjects(development = process.env.NODE_ENV === 'development'): Project[] {
  return projects.filter(p => p.status === 'published' || development).sort((a, b) => a.order - b.order);
}
export function publishedCategories(): string[] {
  return [...new Set(projects.filter(p => p.status === 'published').sort((a,b) => a.order-b.order).map(p => p.category))];
}

// Next static export requires one parameter, even for an empty collection.
// This reserved 404 route is removed by postbuild; drafts are never exported.
export function projectStaticParams() {
  const list = visibleProjects();
  return list.length ? list.map(p => ({ slug: p.slug })) : [{ slug: '__empty__' }];
}

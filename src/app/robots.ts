import type { MetadataRoute } from 'next';
import { abs } from '@/lib/seo';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: [`${new URL(abs('/')).pathname.replace(/\/$/, '')}/admin/`] }],
    sitemap: abs('/sitemap.xml'),
    host: abs('/'),
  };
}

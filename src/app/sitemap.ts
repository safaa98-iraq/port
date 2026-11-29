import type { MetadataRoute } from 'next';
import { listPosts, listProjects } from '@/lib/content';
import { abs, mediaAbs } from '@/lib/seo';
import { isoDate } from '@/lib/text';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = listProjects({ published: true });
  const posts = listPosts().filter((p) => !p.noindex && !p.canonical_url);
  const latest = [...projects.map((p) => p.updated_at), ...posts.map((p) => p.updated_at)].sort().pop();
  return [
    { url: abs('/'), lastModified: isoDate(latest), changeFrequency: 'weekly', priority: 1 },
    { url: abs('/projects'), lastModified: isoDate(projects.map((p) => p.updated_at).sort().pop()), changeFrequency: 'weekly', priority: 0.9 },
    { url: abs('/blog'), lastModified: isoDate(posts.map((p) => p.updated_at).sort().pop()), changeFrequency: 'daily', priority: 0.8 },
    ...projects.map((p) => ({
      url: abs(`/projects/${p.slug}`),
      lastModified: isoDate(p.updated_at),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      images: [p.cover, ...p.media].filter((m) => m && m.kind === 'image').map((m) => mediaAbs(m!.path)),
    })),
    ...posts.map((p) => ({
      url: abs(`/blog/${p.slug}`),
      lastModified: isoDate(p.updated_at),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
      images: p.cover?.kind === 'image' ? [mediaAbs(p.cover.path)] : undefined,
    })),
  ];
}

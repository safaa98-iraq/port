import { getSettings, listPosts } from '@/lib/repo';
import { abs } from '@/lib/seo';
import { isoDate } from '@/lib/text';

export const dynamic = 'force-dynamic';
const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);

export function GET() {
  const s = getSettings();
  const posts = listPosts({ published: true, limit: 50 });
  const items = posts
    .filter((p) => !p.noindex)
    .map(
      (p) => `<item><title>${esc(p.title)}</title><link>${abs(`/blog/${p.slug}`)}</link><guid>${abs(`/blog/${p.slug}`)}</guid><pubDate>${new Date(isoDate(p.published_at) || Date.now()).toUTCString()}</pubDate><description>${esc(p.excerpt)}</description></item>`,
    )
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(`مدونة ${s.site_name}`)}</title><link>${abs('/blog')}</link><description>${esc(s.site_description)}</description><language>ar</language><atom:link href="${abs('/blog/feed.xml')}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}

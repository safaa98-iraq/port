import type { Metadata, Viewport } from 'next';
import '@/styles/fonts.css';
import { getSettings, siteUrl } from '@/lib/repo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings();
  const verification: Metadata['verification'] = {};
  if (s.google_verification) verification.google = s.google_verification;
  if (s.bing_verification) verification.other = { 'msvalidate.01': s.bing_verification };
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${s.site_name} · ${s.site_tagline}`, template: `%s · ${s.site_name}` },
    description: s.site_description,
    applicationName: s.site_name,
    verification,
    alternates: { types: { 'application/rss+xml': [{ url: '/blog/feed.xml', title: `مدونة ${s.site_name}` }] } },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { themeColor: '#2E6CC4', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { getSettings, siteUrl } from '@/lib/content';

const zain = localFont({
  src: [
    { path: '../fonts/zain-300-normal.woff2', weight: '300' },
    { path: '../fonts/zain-400-normal.woff2', weight: '400' },
    { path: '../fonts/zain-700-normal.woff2', weight: '700' },
    { path: '../fonts/zain-800-normal.woff2', weight: '800' },
  ],
  variable: '--font-zain',
  display: 'swap',
});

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
    alternates: { types: { 'application/rss+xml': [{ url: `${siteUrl()}/blog/feed.xml`, title: `مدونة ${s.site_name}` }] } },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = { themeColor: '#2E6CC4', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={zain.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}

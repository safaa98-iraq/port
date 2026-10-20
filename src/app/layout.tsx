import type { Metadata } from 'next';
import '@/styles/globals.css';
import '@/styles/redesign.css';
import { pageMetadata } from '@/lib/metadata';
import { profile } from '@/data/profile';

export const metadata: Metadata = pageMetadata(profile.defaultLanguage);
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang={profile.defaultLanguage} dir={profile.defaultLanguage === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning><body>{children}</body></html>;
}

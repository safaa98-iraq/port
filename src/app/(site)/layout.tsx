import '@/styles/site.css';
import '@/styles/pages.css';
import Script from 'next/script';
import { Header, Footer } from '@/components/chrome';
import { getSettings } from '@/lib/content';
import { JsonLd, organizationLd, websiteLd } from '@/lib/seo';
import SiteMotion from '@/components/site-motion';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = getSettings();
  return (
    <>
      <Script id="js-flag" strategy="beforeInteractive">{`document.documentElement.classList.add('js')`}</Script>
      <a className="skip" href="#main">
        تخطَّ إلى المحتوى
      </a>
      <div className="grain" aria-hidden="true" />
      <div className="cur" aria-hidden="true" />
      <div className="cur-r" aria-hidden="true" />
      <Header s={s} />
      <main id="main">{children}</main>
      <Footer s={s} />
      <JsonLd data={organizationLd()} />
      <JsonLd data={websiteLd()} />
      <SiteMotion />
    </>
  );
}

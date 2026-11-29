import Link from 'next/link';
import '@/styles/site.css';
import '@/styles/pages.css';
import { Header, Footer } from '@/components/chrome';
import { getSettings } from '@/lib/content';

export const metadata = { title: 'الصفحة غير موجودة', robots: { index: false } };

export default function NotFound() {
  const s = getSettings();
  return (
    <>
      <Header s={s} />
      <main className="nf">
        <div>
          <b>404</b>
          <p>الصفحة التي تبحث عنها غير موجودة أو نُقلت.</p>
          <Link className="btn" href="/">
            العودة إلى الرئيسية <span className="ar">←</span>
          </Link>
        </div>
      </main>
      <Footer s={s} />
    </>
  );
}

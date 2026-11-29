import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { logout } from '../actions';
import { AdminNav } from '@/components/admin/nav';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="panel-wrap">
      <aside className="side">
        <Link href="/admin" className="side-logo">
          <span className="mark"><i /></span>
          <b>لوحة التحكم</b>
        </Link>
        <AdminNav />
        <div className="side-foot">
          <a href="/" target="_blank" rel="noopener">عرض الموقع ↗</a>
          <small dir="ltr">{admin.email}</small>
          <form action={logout}>
            <button className="linkbtn">تسجيل الخروج</button>
          </form>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}

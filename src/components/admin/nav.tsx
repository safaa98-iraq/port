'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/admin', label: 'الرئيسية', icon: '◧' },
  { href: '/admin/projects', label: 'المشاريع', icon: '▦' },
  { href: '/admin/posts', label: 'المدونة', icon: '✎' },
  { href: '/admin/media', label: 'مكتبة الوسائط', icon: '▣' },
  { href: '/admin/settings', label: 'الإعدادات', icon: '⚙' },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="side-nav">
      {items.map((i) => {
        const on = i.href === '/admin' ? path === '/admin' : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} className={on ? 'on' : ''}>
            <span aria-hidden="true">{i.icon}</span>
            {i.label}
          </Link>
        );
      })}
    </nav>
  );
}

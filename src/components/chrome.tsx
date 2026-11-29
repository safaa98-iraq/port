import Link from 'next/link';
import type { Settings } from '@/lib/types';

export function Logo({ s }: { s: Settings }) {
  return (
    <Link className="logo" href="/" aria-label={`${s.site_name} — الرئيسية`}>
      <span className="mark" aria-hidden="true">
        <i />
      </span>
      <span>
        <b>{s.site_name}</b>
        <small>{s.site_tagline}</small>
      </span>
    </Link>
  );
}

const NAV = [
  { href: '/#services', label: 'الخدمات' },
  { href: '/projects', label: 'أعمالنا' },
  { href: '/#process', label: 'طريقتنا' },
  { href: '/blog', label: 'المدونة' },
  { href: '/#contact', label: 'تواصل' },
];

export function Header({ s }: { s: Settings }) {
  return (
    <header id="hdr">
      <div className="wrap">
        <Logo s={s} />
        <nav aria-label="القائمة الرئيسية">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} data-go>
              {n.label}
            </Link>
          ))}
        </nav>
        <Link className="btn mag" href="/#contact" data-go>
          ابدأ مشروعك <span className="ar">←</span>
        </Link>
      </div>
    </header>
  );
}

export function Footer({ s }: { s: Settings }) {
  const year = new Date().getFullYear();
  const contacts = [
    s.instagram && { href: s.instagram, label: 'إنستغرام' },
    s.whatsapp && { href: s.whatsapp.startsWith('http') ? s.whatsapp : `https://wa.me/${s.whatsapp.replace(/\D/g, '')}`, label: 'واتساب' },
    s.email && { href: `mailto:${s.email}`, label: s.email },
    s.phone && { href: `tel:${s.phone.replace(/\s/g, '')}`, label: s.phone },
  ].filter(Boolean) as { href: string; label: string }[];
  return (
    <footer>
      <div className="wrap">
        <div className="f-top">
          <Logo s={s} />
          <nav aria-label="روابط التذييل">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} data-go>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        {contacts.length > 0 && (
          <ul className="f-contacts">
            {contacts.map((c) => (
              <li key={c.href}>
                <a href={c.href} target={c.href.startsWith('http') ? '_blank' : undefined} rel="noopener">
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        <div className="f-big" id="fbig" aria-hidden="true">
          {s.site_name} · {s.site_name} · {s.site_name}
        </div>
        <div className="f-bot">
          <span>
            © {year} {s.site_name} {s.site_tagline}
          </span>
          <span>{s.handle}</span>
        </div>
      </div>
    </footer>
  );
}

export function contactLinks(s: Settings) {
  return {
    primary: s.instagram || (s.email ? `mailto:${s.email}` : '#'),
    primaryLabel: s.instagram ? 'راسلنا على إنستغرام' : 'راسلنا',
    whatsapp: s.whatsapp ? (s.whatsapp.startsWith('http') ? s.whatsapp : `https://wa.me/${s.whatsapp.replace(/\D/g, '')}`) : '',
  };
}

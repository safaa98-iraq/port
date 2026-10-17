'use client';
import { useEffect, useRef, useState } from 'react';
import { profile } from '@/data/profile';
import { navigation } from '@/data/navigation';
import { copy } from '@/data/copy';
import { LanguageSwitcher, useLanguage } from './language';

export function SiteHeader({ projectPath }: { projectPath?: string }) {
  const { t, home } = useLanguage();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus(); }
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);
  return <header className="site-header">
    <a className="wordmark" href={home}>{t(profile.name)}<span className="wordmark-dot" aria-hidden="true">®</span></a>
    <span className="header-role">{t(profile.title)}</span>
    <div className="header-actions">
      <nav id="main-navigation" className={open ? 'main-navigation is-open' : 'main-navigation'} aria-label={t(copy.chapters)}>
        {navigation.filter(item => profile.sections[item.section]).map(item => <a key={item.id} href={`${projectPath ? home : ''}#${item.id}`} onClick={() => setOpen(false)}>{t(item.label)}</a>)}
      </nav>
      <LanguageSwitcher path={projectPath} />
      <button ref={menuButton} className="menu-toggle" aria-label={t(open ? copy.closeMenu : copy.openMenu)} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? '−' : '+'}</button>
    </div>
  </header>;
}

export function ContactLinks({ className = '' }: { className?: string }) {
  const { t } = useLanguage();
  const links = [
    profile.email && { href: `mailto:${profile.email}`, label: profile.email },
    profile.whatsapp && { href: `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`, label: 'WhatsApp' },
    profile.github && { href: profile.github, label: 'GitHub' },
    profile.linkedin && { href: profile.linkedin, label: 'LinkedIn' },
    profile.resume && { href: profile.resume, label: t(copy.resume) },
  ].filter((link): link is { href: string; label: string } => Boolean(link));
  if (!links.length) return null;
  return <div className={`contact-links ${className}`}>{links.map(link => <a key={link.href} href={link.href} dir="auto">{link.label}<span aria-hidden="true"> ↗</span></a>)}</div>;
}

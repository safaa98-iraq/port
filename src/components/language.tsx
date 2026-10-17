'use client';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import type { Language, Localized } from '@/data/types';
import { localized } from '@/data/types';
import { profile } from '@/data/profile';

const LanguageContext = createContext<Language>('en');
export function LanguageProvider({ language, children }: { language: Language; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('section-entered');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .06 });
    document.querySelectorAll('.intro-section, .profile-section, .projects-heading, .contact-section').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return <LanguageContext.Provider value={language}><div lang={language} dir={language === 'ar' ? 'rtl' : 'ltr'} className={`site lang-${language}`}>{children}</div></LanguageContext.Provider>;
}
export function useLanguage() {
  const language = useContext(LanguageContext);
  return { language, t: (value: Localized) => localized(value, language), home: language === 'ar' ? '/ar/' : profile.defaultLanguage === 'en' ? '/' : '/en/' };
}
export function LanguageSwitcher({ path = '' }: { path?: string }) {
  const { language } = useLanguage();
  return <div className="language-switcher" aria-label={language === 'ar' ? 'اللغة' : 'Language'} dir="ltr">
    <a href={`${profile.defaultLanguage === 'en' ? '/' : '/en/'}${path}`} lang="en" aria-label="English" aria-current={language === 'en' ? 'page' : undefined}>EN</a>
    <span aria-hidden="true">/</span>
    <a href={`/ar/${path}`} lang="ar" aria-label="العربية" aria-current={language === 'ar' ? 'page' : undefined}>ع</a>
  </div>;
}

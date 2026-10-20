import type { Language, Localized } from './types';

export const profile = {
  name: { en: 'Laila Ahmed', ar: 'ليلى أحمد' } as Localized,
  firstName: { en: 'Laila', ar: 'ليلى' } as Localized,
  initials: 'LA',
  title: { en: 'Web Developer', ar: 'مطوّر ويب' } as Localized,
  bio: {
    en: 'I develop websites and web applications, from interfaces to dashboards and databases, with a focus on clear usability and well-organized content.',
    ar: 'أطوّر مواقع وتطبيقات ويب، من الواجهات إلى لوحات التحكم وقواعد البيانات، مع اهتمام بوضوح الاستخدام وتنظيم المحتوى.',
  } as Localized,
  image: '',
  email: '',
  whatsapp: '', // International format, e.g. +964…
  github: '',
  linkedin: '',
  resume: '',
  year: 2026,
  version: '1.0',
  defaultLanguage: 'en' as Language,
  siteUrl: 'http://localhost:3000',
  badges: ['Web Developer', 'Laravel / PHP', 'React / Next.js'],
  introVisual: '/images/decor/amiga-computer.webp',
  introVisualWidth: 1261,
  introVisualHeight: 1247,
  introVisualAlt: { en: 'A vintage beige Amiga computer with a monitor, keyboard and mouse', ar: 'حاسوب Amiga قديم باللون البيج مع شاشة ولوحة مفاتيح وفأرة' } as Localized,
  intro: {
    first: { en: 'Hi! I’m Laila.', ar: 'مرحبًا! أنا ليلى.' } as Localized,
    second: { en: 'I build websites', ar: 'أطوّر مواقع ويب' } as Localized,
    emphasis: { en: 'that work.', ar: 'تعمل بإتقان.' } as Localized,
  },
  education: [] as { period: string; description: Localized }[],
  experience: [] as { period: string; description: Localized }[],
  approach: [
    { en: 'Understand the idea.', ar: 'فهم الفكرة.' },
    { en: 'Organize the content.', ar: 'تنظيم المحتوى.' },
    { en: 'Build with care.', ar: 'تنفيذ بعناية.' },
    { en: 'Test the details.', ar: 'اختبار التفاصيل.' },
  ] as Localized[],
  sections: { intro: true, profile: true, contents: true, projects: true, contact: true },
};

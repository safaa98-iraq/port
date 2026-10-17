import type { Skill, Localized } from './types';

export const skillGroups: Record<Skill['group'], Localized> = {
  frontend: { en: 'Front-end', ar: 'الواجهات' },
  backend: { en: 'Back-end', ar: 'الخادم' },
  data: { en: 'Databases', ar: 'البيانات' },
  tools: { en: 'Tools', ar: 'الأدوات' },
};

// Initial list supplied by Safaa. Edit or remove individual tools as needed.
export const skills: Skill[] = [
  ...['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS'].map((name, order) => ({ id: name.toLowerCase().replaceAll(' ', '-'), name, group: 'frontend' as const, order, visible: true })),
  ...['PHP', 'Laravel', 'Node.js', 'Express'].map((name, order) => ({ id: name.toLowerCase(), name, group: 'backend' as const, order, visible: true })),
  ...['MySQL', 'PostgreSQL', 'Prisma'].map((name, order) => ({ id: name.toLowerCase(), name, group: 'data' as const, order, visible: true })),
  ...['Git', 'GitHub'].map((name, order) => ({ id: name.toLowerCase(), name, group: 'tools' as const, order, visible: true })),
];

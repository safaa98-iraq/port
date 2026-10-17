import type { Skill, Localized } from './types';

export const skillGroups: Record<Skill['group'], Localized> = {
  frontend: { en: 'Front-end', ar: 'الواجهات' },
  backend: { en: 'Back-end', ar: 'الخادم' },
  data: { en: 'Databases', ar: 'البيانات' },
  tools: { en: 'Tools', ar: 'الأدوات' },
};

// Initial list supplied by Safaa. Edit or remove individual tools as needed.
// Icons reference symbols in public/images/skills/icons.svg; omit to show text only.
const icons: Record<string, string> = {
  HTML: 'html5', CSS: 'css', JavaScript: 'javascript', TypeScript: 'typescript',
  React: 'react', 'Next.js': 'nextdotjs', 'Tailwind CSS': 'tailwindcss',
  PHP: 'php', Laravel: 'laravel', 'Node.js': 'nodedotjs', Express: 'express',
  MySQL: 'mysql', PostgreSQL: 'postgresql', Prisma: 'prisma', Git: 'git', GitHub: 'github',
};
export const skills: Skill[] = [
  ...['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Tailwind CSS'].map((name, order) => ({ id: name.toLowerCase().replaceAll(' ', '-'), name, icon: icons[name], group: 'frontend' as const, order, visible: true })),
  ...['PHP', 'Laravel', 'Node.js', 'Express'].map((name, order) => ({ id: name.toLowerCase(), name, icon: icons[name], group: 'backend' as const, order, visible: true })),
  ...['MySQL', 'PostgreSQL', 'Prisma'].map((name, order) => ({ id: name.toLowerCase(), name, icon: icons[name], group: 'data' as const, order, visible: true })),
  ...['Git', 'GitHub'].map((name, order) => ({ id: name.toLowerCase(), name, icon: icons[name], group: 'tools' as const, order, visible: true })),
];

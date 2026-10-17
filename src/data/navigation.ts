import type { Localized } from './types';
export const navigation: { id: string; section: 'projects' | 'profile' | 'contact'; label: Localized }[] = [
  { id: 'work', section: 'projects', label: { en: 'Work', ar: 'الأعمال' } },
  { id: 'about', section: 'profile', label: { en: 'About', ar: 'نبذة' } },
  { id: 'contact', section: 'contact', label: { en: 'Contact', ar: 'التواصل' } },
];

// A disposable dev route exercises the real components with decorative QA assets.
// It never edits portfolio records and is deleted before building or publishing.
import { chromium, expect } from '@playwright/test';
import { mkdir, readFile, writeFile, rm, rmdir } from 'node:fs/promises';
const directory = new URL('../src/app/gallery-qa/', import.meta.url);
const file = new URL('page.tsx', directory);
const fixture = `
'use client';
import { useSearchParams } from 'next/navigation';
import { ProjectDetail } from '@/components/projects';
import type { Project, ProjectLayout } from '@/data/types';
export default function QA() {
  const params = useSearchParams();
  const project: Project = {
    id: 'qa', slug: 'qa', title: 'Gallery QA', category: 'web-applications',
    summary: { en: 'Temporary QA fixture', ar: 'اختبار مؤقت' },
    technologies: [], features: [], status: 'draft', featured: false, order: 1,
    background: 'dark', layout: (params.get('layout') || 'browser') as ProjectLayout,
    coverImage: { src: '/images/decor/og-cover.png', width: 1200, height: 630, alt: { en: 'QA first image', ar: 'صورة الاختبار الأولى' } },
    gallery: [{ src: '/images/decor/retro-computer.svg', width: 520, height: 500, alt: { en: 'QA second image', ar: 'صورة الاختبار الثانية' } }],
  };
  return <ProjectDetail language={params.get('lang') === 'ar' ? 'ar' : 'en'} project={project} />;
}
`;
try { await readFile(file); throw new Error('QA route already exists; preserve it'); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
await mkdir(directory, { recursive: true });
await writeFile(file, fixture);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  for (const layout of ['browser', 'desktop', 'mobile-grid', 'full-bleed', 'split']) {
    await page.goto(`http://127.0.0.1:3000/gallery-qa/?layout=${layout}`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gallery QA');
    const imageButton = page.getByRole('button', { name: 'Enlarge image: QA first image', exact: true });
    await imageButton.click();
    await expect(page.locator('dialog')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.lightbox-image')).toHaveAttribute('alt', 'QA second image');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('.lightbox-image')).toHaveAttribute('alt', 'QA first image');
    await page.keyboard.press('Tab');
    if (!(await page.evaluate(() => document.activeElement.closest('dialog') !== null))) throw new Error('Focus escaped modal');
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toHaveCount(0);
    await expect(imageButton).toBeFocused();
    await page.setViewportSize({ width: 375, height: 900 });
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error(`Overflow in ${layout}`);
    await page.setViewportSize({ width: 1440, height: 900 });
    console.log(`PASS: ${layout} layout, arrows, modal focus, Escape, focus restoration, mobile overflow.`);
  }
  await page.goto('http://127.0.0.1:3000/gallery-qa/?lang=ar', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'تكبير الصورة: صورة الاختبار الأولى', exact: true }).click();
  await expect(page.locator('dialog')).toBeVisible();
  await page.getByRole('button', { name: 'إغلاق الصورة', exact: true }).click();
  await expect(page.locator('dialog')).toHaveCount(0);
  console.log('PASS: Arabic project detail and modal controls.');
} finally {
  if ((await readFile(file, 'utf8')) === fixture) { await rm(file); await rmdir(directory); }
  else console.error('QA route changed externally; preserved it.');
  await browser.close();
}

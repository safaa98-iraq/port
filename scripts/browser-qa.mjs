import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const origin = process.env.QA_ORIGIN || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
await mkdir('artifacts', { recursive: true });
const results = [];
for (const width of [375, 768, 1024, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const path of ['/', '/ar/']) {
    const response = await page.goto(origin + path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const measurements = await page.evaluate(() => ({
      width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
      headings: document.querySelectorAll('h1').length,
      emptyLinks: document.querySelectorAll('a[href="#"]').length,
      lang: document.documentElement.lang,
      overflowElements: [...document.querySelectorAll('body *')].filter(el => {
        const r = el.getBoundingClientRect();
        return r.width && (r.right > innerWidth + 2 || r.left < -2) && !el.closest('.selection-decoration, .mobile-gallery') && !el.classList.contains('sr-only') && !el.classList.contains('skip-link');
      }).map(el => `${el.tagName}.${el.className}`).slice(0, 15),
    }));
    if (response.status() !== 200 || measurements.scrollWidth > width || measurements.headings !== 1 || measurements.emptyLinks || errors.length) throw new Error(JSON.stringify({ path, width, status: response.status(), measurements, errors }));
    results.push({ path, width, ...measurements, errors });
    await page.screenshot({ path: `artifacts/${path === '/' ? 'en' : 'ar'}-${width}.png`, fullPage: true });
    if (width === 375) {
      const menu = page.getByRole('button', { name: path === '/' ? 'Open navigation' : 'فتح القائمة' });
      await menu.click();
      await page.locator('#main-navigation a').first().click();
      if (await menu.getAttribute('aria-expanded') !== 'false') throw new Error('Mobile menu did not close after navigation');
      await menu.click();
      await page.keyboard.press('Escape');
      if (await menu.getAttribute('aria-expanded') !== 'false') throw new Error('Escape did not close mobile menu');
    }
  }
  await page.close();
}
const page = await browser.newPage();
await page.goto(origin);
await page.getByRole('link', { name: 'العربية', exact: true }).click();
await page.waitForURL('**/ar/');
await page.waitForFunction(() => document.documentElement.dir === 'rtl');
if (await page.locator('html').getAttribute('dir') !== 'rtl') throw new Error('Language switch did not set RTL');
await page.getByRole('link', { name: 'English', exact: true }).click();
await page.waitForURL(origin + '/');
await writeFile('artifacts/browser-qa.json', JSON.stringify(results, null, 2));
await browser.close();
console.log(`PASS: ${results.length} responsive language checks, mobile menu, Escape, language navigation. Screenshots saved to artifacts/.`);

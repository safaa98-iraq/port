// End-to-end smoke test: login, upload media, publish a project and a post, check public pages.
// Usage: start the site (npm run dev), then:
//   E2E_ORIGIN=http://127.0.0.1:3000 E2E_EMAIL=... E2E_PASSWORD=... E2E_FILES=/path/a.png,/path/b.mp4 node scripts/e2e.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';

const ORIGIN = process.env.E2E_ORIGIN || 'http://127.0.0.1:3000';
const files = (process.env.E2E_FILES || '').split(',').filter(Boolean);
const shots = process.env.E2E_SHOTS || 'artifacts';
fs.mkdirSync(shots, { recursive: true });

const browser = await chromium.launch(process.env.E2E_CHROME ? { executablePath: process.env.E2E_CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const ok = (c, m) => {
  if (!c) throw new Error('FAIL: ' + m);
  console.log('✓', m);
};

await page.goto(ORIGIN + '/admin');
ok(page.url().includes('/admin/login'), 'admin redirects to login');
await page.fill('input[name=email]', process.env.E2E_EMAIL);
await page.fill('input[name=password]', process.env.E2E_PASSWORD);
await page.click('button:has-text("دخول")');
await page.waitForURL(ORIGIN + '/admin');
ok(true, 'logged in');
await page.screenshot({ path: `${shots}/admin-dashboard.png`, fullPage: true });

// project: open first project, upload to gallery, set cover, publish
await page.goto(ORIGIN + '/admin/projects');
await page.click('.prow-info a >> nth=0');
await page.waitForSelector('.editor');
const input = page.locator('.drop input[type=file]').first();
await input.setInputFiles(files);
await page.waitForFunction((n) => document.querySelectorAll('.gal-list li').length >= n, files.length, { timeout: 60000 });
ok(true, `uploaded ${files.length} files to gallery`);
await page.click('.gal-list li >> nth=0 >> button[title="اجعليها الغلاف"]');
await page.fill('input[placeholder^="وصف يظهر"] >> nth=0', 'الصفحة الرئيسية');
await page.click('button:has-text("حفظ التغييرات"), button:has-text("نشر")');
await page.waitForSelector('.toast.ok');
ok(true, 'project saved');
await page.screenshot({ path: `${shots}/admin-project.png`, fullPage: true });
const slug = await page.inputValue('.slug input');

// media alt
await page.goto(ORIGIN + '/admin/media');
await page.click('.lib-grid .pick >> nth=0');
await page.fill('.drawer textarea', 'لقطة من واجهة المشروع');
await page.click('.drawer button:has-text("حفظ")');
await page.waitForSelector('.drawer .muted:has-text("حُفظ")');
ok(true, 'alt text saved');

// post: publish the seeded draft
await page.goto(ORIGIN + '/admin/posts');
await page.click('.tbl a >> nth=0');
await page.waitForSelector('.md-ta');
await page.click('.md-tabs button:has-text("معاينة")');
await page.waitForSelector('.md-prev h2');
ok(true, 'markdown preview renders');
await page.click('button:has-text("نشر")');
await page.waitForSelector('.toast.ok');
ok(true, 'post published');
await page.screenshot({ path: `${shots}/admin-post.png`, fullPage: true });
const postSlug = await page.inputValue('.slug input');

// public checks (fresh context = visitor)
const visitor = await browser.newPage({ viewport: { width: 1440, height: 900 } });
visitor.on('pageerror', (e) => errors.push(e.message));
let r = await visitor.goto(`${ORIGIN}/projects/${encodeURIComponent(slug)}`);
ok(r.status() === 200, 'project page public');
ok((await visitor.locator('.gallery figure').count()) === files.length, 'gallery shows all media');
ok((await visitor.locator('script[type="application/ld+json"]').count()) >= 3, 'project JSON-LD present');
await visitor.waitForTimeout(1500);
await visitor.screenshot({ path: `${shots}/project.png`, fullPage: true });
r = await visitor.goto(`${ORIGIN}/blog/${encodeURIComponent(postSlug)}`);
ok(r.status() === 200, 'post page public');
ok(await visitor.locator('meta[property="og:type"][content="article"]').count(), 'post has og:type article');
ok((await visitor.locator('link[rel=canonical]').count()) === 1, 'post has canonical');
await visitor.waitForTimeout(1500);
await visitor.screenshot({ path: `${shots}/post.png`, fullPage: true });
const sm = await (await fetch(`${ORIGIN}/sitemap.xml`)).text();
ok(sm.includes(encodeURIComponent(postSlug).slice(0, 20)) || sm.includes(postSlug.slice(0, 10)), 'sitemap lists post');
const media = await visitor.evaluate(async (o) => {
  const src = document.querySelector('.post-cover img, .prose img')?.getAttribute('src');
  return src || null;
}, ORIGIN);
console.log('media sample', media);
await visitor.goto(ORIGIN + '/');
await visitor.waitForTimeout(4500);
await visitor.screenshot({ path: `${shots}/home.png` });
await browser.close();
ok(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));

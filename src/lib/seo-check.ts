/** SEO analysis shared by the editor (live) and the dashboard. Pure function. */
import { normalizeArabic, stripMarkdown, wordCount } from './text';

export type SeoInput = {
  type: 'post' | 'project';
  title: string;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  body: string;
  focusKeyword: string;
  hasCover: boolean;
  coverAlt: string;
  galleryCount?: number;
  galleryMissingAlt?: number;
};
export type SeoCheck = { id: string; label: string; status: 'good' | 'warn' | 'bad'; hint?: string };

const count = (hay: string, needle: string) => {
  if (!needle) return 0;
  let n = 0;
  let i = hay.indexOf(needle);
  while (i !== -1) {
    n++;
    i = hay.indexOf(needle, i + needle.length);
  }
  return n;
};

export function effectiveTitle(i: Pick<SeoInput, 'seoTitle' | 'title'>) {
  return (i.seoTitle || i.title).trim();
}
export function effectiveDescription(i: Pick<SeoInput, 'seoDescription' | 'excerpt' | 'body'>) {
  return (i.seoDescription || i.excerpt || stripMarkdown(i.body).slice(0, 155)).trim();
}

export function analyzeSeo(i: SeoInput): { score: number; checks: SeoCheck[] } {
  const checks: SeoCheck[] = [];
  const add = (id: string, label: string, status: SeoCheck['status'], hint?: string) => checks.push({ id, label, status, hint });
  const title = effectiveTitle(i);
  const desc = effectiveDescription(i);
  const kw = normalizeArabic(i.focusKeyword.trim());
  const N = (s: string) => normalizeArabic(s);
  const words = wordCount(i.body) + (i.type === 'project' ? wordCount(i.excerpt) : 0);
  const minWords = i.type === 'post' ? 300 : 80;

  // title
  if (title.length >= 30 && title.length <= 60) add('title-len', `طول العنوان ${title.length} حرفاً`, 'good');
  else add('title-len', `طول العنوان ${title.length} حرفاً`, title.length < 15 || title.length > 70 ? 'bad' : 'warn', 'الأفضل بين 30 و60 حرفاً حتى يظهر كاملاً في Google.');

  // description
  if (!i.seoDescription && !i.excerpt) add('desc', 'لا يوجد وصف', 'bad', 'اكتب وصفاً يظهر تحت العنوان في نتائج البحث.');
  else if (desc.length >= 70 && desc.length <= 160) add('desc', `طول الوصف ${desc.length} حرفاً`, 'good');
  else add('desc', `طول الوصف ${desc.length} حرفاً`, 'warn', 'الأفضل بين 70 و160 حرفاً.');

  // keyword
  if (!kw) {
    add('kw', 'لم تحدد كلمة مفتاحية', 'warn', 'اختر العبارة التي تريد الظهور بها في البحث، مثل «متجر إلكتروني».');
  } else {
    const body = N(stripMarkdown(i.body));
    add('kw-title', 'الكلمة المفتاحية في العنوان', N(title).includes(kw) ? 'good' : 'bad', 'ضعها في عنوان SEO، ويفضل قرب البداية.');
    add('kw-desc', 'الكلمة المفتاحية في الوصف', N(desc).includes(kw) ? 'good' : 'warn');
    const kwSlug = N(i.focusKeyword).trim().replace(/\s+/g, '-');
    add('kw-slug', 'الكلمة المفتاحية في الرابط', N(decodeURIComponent(i.slug)).includes(kwSlug) ? 'good' : 'warn', 'اجعل الرابط يحتوي الكلمة المفتاحية.');
    if (i.type === 'post') {
      const first = N(stripMarkdown(i.body.split(/\n\s*\n/)[0] || ''));
      add('kw-intro', 'الكلمة المفتاحية في الفقرة الأولى', first.includes(kw) ? 'good' : 'warn');
      const h2 = (i.body.match(/^#{2,3}\s.+$/gm) || []).map(N);
      add('kw-h2', 'الكلمة المفتاحية في عنوان فرعي', h2.some((h) => h.includes(kw)) ? 'good' : 'warn');
      const kwWords = kw.split(/\s+/).length;
      const density = words ? (count(body, kw) * kwWords * 100) / words : 0;
      const d = Math.round(density * 10) / 10;
      add(
        'kw-density',
        `كثافة الكلمة المفتاحية ${d}%`,
        density >= 0.5 && density <= 3 ? 'good' : density > 3 ? 'bad' : 'warn',
        density > 3 ? 'التكرار الزائد يضر. خففه.' : 'الأفضل بين 0.5% و3%.',
      );
    }
  }

  // content
  add('words', `عدد الكلمات ${words}`, words >= minWords ? 'good' : words >= minWords / 2 ? 'warn' : 'bad', `الحد الأدنى المقترح ${minWords} كلمة.`);
  if (i.type === 'post') {
    const h2count = (i.body.match(/^##\s/gm) || []).length;
    add('h2', `عناوين فرعية: ${h2count}`, h2count >= 2 ? 'good' : h2count === 1 ? 'warn' : 'bad', 'قسّم المقال بعناوين ## لتسهيل القراءة والفهرسة.');
    const internal = (i.body.match(/\]\((\/[^)]*)\)/g) || []).length;
    add('internal', `روابط داخلية: ${internal}`, internal >= 1 ? 'good' : 'warn', 'اربط المقال بصفحة خدمة أو مشروع أو مقال آخر.');
    const imgs = i.body.match(/!\[([^\]]*)\]\(/g) || [];
    const noAlt = imgs.filter((m) => /!\[\s*\]/.test(m)).length;
    if (imgs.length) add('body-alt', noAlt ? `${noAlt} صورة بلا نص بديل` : 'كل صور المقال لها نص بديل', noAlt ? 'bad' : 'good');
  }

  // images
  if (!i.hasCover) add('cover', 'لا توجد صورة غلاف', i.type === 'project' ? 'bad' : 'warn', 'صورة الغلاف تظهر عند المشاركة وفي نتائج الصور.');
  else add('cover-alt', i.coverAlt.trim() ? 'صورة الغلاف لها نص بديل' : 'صورة الغلاف بلا نص بديل', i.coverAlt.trim() ? 'good' : 'bad', 'صف الصورة في حقل النص البديل من مكتبة الوسائط.');
  if (i.type === 'project' && i.galleryCount !== undefined) {
    if (!i.galleryCount) add('gallery', 'المعرض فارغ', 'warn', 'أضف لقطات شاشة أو فيديو للمشروع.');
    else if (i.galleryMissingAlt) add('gallery-alt', `${i.galleryMissingAlt} من وسائط المعرض بلا نص بديل`, 'warn');
    else add('gallery-alt', 'كل وسائط المعرض لها نص بديل', 'good');
  }

  // slug
  const slugLen = decodeURIComponent(i.slug).length;
  add('slug', `طول الرابط ${slugLen} حرفاً`, slugLen > 0 && slugLen <= 60 ? 'good' : 'warn', 'رابط قصير وواضح أفضل.');

  const weight = { good: 1, warn: 0.5, bad: 0 };
  const score = Math.round((checks.reduce((s, c) => s + weight[c.status], 0) / checks.length) * 100);
  return { score, checks };
}

/** Shared helpers usable on server and client. */

const TASHKEEL = /[ً-ٰٟـ]/g;

export function normalizeArabic(s: string) {
  return s
    .replace(TASHKEEL, '')
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .toLowerCase();
}

export function slugify(s: string) {
  return s
    .replace(TASHKEEL, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function stripMarkdown(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function wordCount(md: string) {
  const t = stripMarkdown(md);
  return t ? t.split(' ').length : 0;
}

export function readingMinutes(md: string) {
  return Math.max(1, Math.round(wordCount(md) / 200));
}

export function truncate(s: string, n: number) {
  const t = s.replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  return cut.slice(0, cut.lastIndexOf(' ') > n * 0.6 ? cut.lastIndexOf(' ') : cut.length) + '…';
}

const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
export function formatDate(sqlDate: string | null | undefined) {
  if (!sqlDate) return '';
  const d = new Date(sqlDate.replace(' ', 'T') + (sqlDate.includes('Z') ? '' : 'Z'));
  if (isNaN(+d)) return '';
  return `${d.getUTCDate()} ${AR_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export function isoDate(sqlDate: string | null | undefined) {
  if (!sqlDate) return undefined;
  const d = new Date(sqlDate.replace(' ', 'T') + (sqlDate.includes('Z') ? '' : 'Z'));
  return isNaN(+d) ? undefined : d.toISOString();
}

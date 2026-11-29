import type Database from 'better-sqlite3';

export const DEFAULT_SETTINGS: Record<string, string> = {
  site_name: 'المربع الأزرق',
  site_tagline: 'لهندسة البرمجيات',
  site_description:
    'وكالة المربع الأزرق لهندسة البرمجيات: نصمّم ونبني المتاجر الإلكترونية ومواقع الشركات وأنظمة الإدارة منذ 2018.',
  site_url: '',
  founded: '2018',
  city: 'العراق',
  instagram: 'https://instagram.com/bluesquare.iq',
  whatsapp: '',
  email: '',
  phone: '',
  handle: 'bluesquare.iq',
  google_verification: '',
  bing_verification: '',
};

const projects = [
  {
    slug: 'bazaar',
    title: 'بازار',
    kind: 'منصة متاجر إلكترونية',
    summary: 'منصة تتيح لأصحاب المشاريع في العراق إنشاء متجر إلكتروني وإدارته من لوحة تحكم واحدة.',
    url: 'https://bazaar-iq.store',
    tags: 'SaaS، متاجر، لوحة تحكم',
    color1: '#1E4FA8',
    color2: '#4E8CF0',
  },
  {
    slug: 'karbala-research-center',
    title: 'مركز كربلاء للدراسات والبحوث',
    kind: 'موقع مؤسسة بحثية',
    summary: 'موقع يعرض إحصائيات وبيانات عن مدينة كربلاء بطريقة منظمة وسهلة التصفح.',
    url: '',
    tags: 'موقع مؤسسة، بيانات، إحصائيات',
    color1: '#0B1D3A',
    color2: '#2E6CC4',
  },
  {
    slug: 'iraq-revealed',
    title: 'Iraq Revealed',
    kind: 'منصة رحلات ثقافية',
    summary: 'منصة لعرض رحلات وجولات ثقافية في العراق، مبنية كتطبيق ديناميكي بإطار Laravel.',
    url: '',
    tags: 'Laravel، سياحة، حجوزات',
    color1: '#123A85',
    color2: '#6FA3F5',
  },
  {
    slug: 'yameen',
    title: 'يمين',
    kind: 'أدوات نصوص عربية',
    summary: 'موقع أدوات لتصحيح النص العربي ومعاينة الخطوط العربية مباشرة في المتصفح.',
    url: 'https://yameen.app',
    tags: 'أدوات ويب، عربي، خطوط',
    color1: '#2E6CC4',
    color2: '#B9D6FF',
  },
];

const draftPost = {
  slug: 'متجر-الكتروني-ام-صفحة-انستغرام',
  title: 'متجر إلكتروني أم صفحة إنستغرام: أيهما يناسب مشروعك؟',
  excerpt:
    'مقارنة عملية بين البيع عبر صفحة إنستغرام والبيع عبر متجر إلكتروني مستقل، ومتى يكون الانتقال إلى المتجر قراراً صحيحاً.',
  tags: 'متاجر إلكترونية، تسويق، إنستغرام',
  focus_keyword: 'متجر إلكتروني',
  body: `كثير من المشاريع في العراق تبدأ البيع من صفحة إنستغرام، وهذا قرار منطقي في البداية: لا تكلفة، وجمهور موجود، وتواصل مباشر. لكن مع زيادة الطلبات يظهر السؤال: هل أحتاج **متجر إلكتروني** خاص بي؟

## ما الذي تقدمه صفحة إنستغرام؟

- وصول سريع إلى جمهور يتصفح يومياً.
- تكلفة بدء قريبة من الصفر.
- تواصل شخصي مع كل زبون عبر الرسائل.

لكن الصفحة ليست مكاناً منظماً للبيع: الأسعار تضيع في التعليقات، والطلبات تتوزع بين الرسائل، ولا توجد طريقة واضحة لمتابعة المخزون.

## ما الذي يضيفه المتجر الإلكتروني؟

المتجر يجمع المنتجات والأسعار والطلبات في مكان واحد. الزبون يرى المنتج وسعره ويطلب مباشرة، وأنت ترى الطلبات في لوحة تحكم بدل البحث في الرسائل.

- صفحة لكل منتج بصوره ووصفه وسعره.
- سلة وطلب مباشر دون انتظار الرد.
- لوحة تحكم للطلبات والمخزون.
- ظهور في نتائج البحث في Google.

## متى يكون الانتقال إلى المتجر قراراً صحيحاً؟

إذا كنت ترد على نفس سؤال السعر عشرات المرات يومياً، أو تضيع منك طلبات بين الرسائل، أو تريد أن يجدك زبون لا يتابع صفحتك، فهذه علامات واضحة على أن المتجر سيوفر وقتك.

## هل أترك إنستغرام؟

لا. أفضل نتيجة تأتي من الجمع بينهما: إنستغرام لجذب الجمهور وبناء الثقة، والمتجر لإتمام الطلب وتنظيمه. ضع رابط المتجر في الصفحة، وحوّل كل سؤال عن السعر إلى رابط منتج.

إذا أردت معرفة ما يناسب مشروعك تحديداً، [راسلنا](/#contact) وسنناقش احتياجك قبل أي التزام.`,
};

export function seed(db: Database.Database) {
  const setS = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) setS.run(k, v);
  const insP = db.prepare(
    `INSERT INTO projects (slug, title, kind, summary, url, tags, color1, color2, status, featured, sort_order)
     VALUES (@slug, @title, @kind, @summary, @url, @tags, @color1, @color2, 'published', 1, @sort_order)`,
  );
  projects.forEach((p, i) => insP.run({ ...p, sort_order: i }));
  db.prepare(
    `INSERT INTO posts (slug, title, excerpt, body, tags, focus_keyword, status) VALUES (@slug, @title, @excerpt, @body, @tags, @focus_keyword, 'draft')`,
  ).run(draftPost);
}

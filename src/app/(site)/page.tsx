import Link from 'next/link';
import { Art } from '@/components/art';
import { StackCard } from '@/components/project-card';
import { PostCard } from '@/components/post-card';
import HomeMotion, { IntroFlag } from '@/components/home-motion';
import { contactLinks } from '@/components/chrome';
import { getSettings, listPosts, listProjects } from '@/lib/repo';
import { pageMetadata } from '@/lib/seo';

export function generateMetadata() {
  const s = getSettings();
  return pageMetadata({
    title: `${s.site_name} · ${s.site_tagline} | متاجر إلكترونية ومواقع شركات وأنظمة إدارة`,
    description: s.site_description,
    path: '/',
    absoluteTitle: true,
  });
}

const SERVICES = [
  {
    n: '01',
    title: 'المتاجر الإلكترونية',
    desc: 'متجر يعرض منتجاتك ويستقبل الطلبات مباشرة، مع لوحة تحكم سهلة.',
    items: ['عرض المنتجات والأسعار', 'سلة وطلب مباشر', 'لوحة تحكم للطلبات والمخزون'],
    art: 'cart',
  },
  {
    n: '02',
    title: 'مواقع الشركات',
    desc: 'موقع يقدّم شركتك بوضوح ويحوّل الزائر إلى عميل.',
    items: ['هوية بصرية متسقة', 'سرعة وتجاوب مع الهاتف', 'صفحات خدمات وتواصل'],
    art: 'browser',
  },
  {
    n: '03',
    title: 'الأنظمة ولوحات التحكم',
    desc: 'أنظمة مبنية على طريقة عمل مؤسستك، لا العكس.',
    items: ['تقارير وإحصائيات', 'صلاحيات للمستخدمين', 'نسخة ويب وتطبيق هاتف'],
    art: 'dash',
  },
  {
    n: '04',
    title: 'حلول الذكاء الاصطناعي',
    desc: 'أدوات ذكية داخل موقعك أو نظامك لتختصر الوقت.',
    items: ['ردود آلية على العملاء', 'تلخيص البيانات وتصنيفها', 'أتمتة المهام المتكررة'],
    art: 'robot',
  },
];

const STEPS = [
  ['١', 'جلسة لفهم مشروعك', 'نسمع عن عملك وجمهورك وما تريد أن يحققه الموقع أو النظام.'],
  ['٢', 'خطة وتصميم', 'نرتّب الصفحات والمزايا، ونصمّم الواجهات وتوافق عليها قبل البرمجة.'],
  ['٣', 'تطوير واختبار', 'نبني المشروع ونختبره على الحاسوب والهاتف، وتتابع التقدم أولاً بأول.'],
  ['٤', 'إطلاق ودعم', 'نطلق المشروع باسمك، وندرّب فريقك، ونبقى معك بعد التسليم.'],
];

const PRINCIPLES = [
  ['key', 'الملكية باسمك', 'النطاق والكود والحسابات تُسلَّم لك كاملة.'],
  ['shield', 'كود متين وآمن', 'نختبر قبل الإطلاق ونتبع ممارسات حماية واضحة.'],
  ['badge_star', 'تسليم موثّق', 'كل مرحلة موثقة، فتعرف ما أُنجز وما بقي.'],
  ['chat', 'تواصل واضح', 'تعرف من يعمل على مشروعك ومتى تصلك التحديثات.'],
];

const MQ = ['متاجر إلكترونية', 'مواقع شركات', 'أنظمة إدارة', 'حلول ذكية'];

export default function Home() {
  const s = getSettings();
  const projects = listProjects({ published: true }).filter((p) => p.featured).slice(0, 6);
  const posts = listPosts({ published: true, limit: 3 });
  const c = contactLinks(s);
  const marquee = (
    <span>
      {MQ.map((m) => (
        <span key={m}>
          {m}
          <em>✦</em>
        </span>
      ))}
    </span>
  );
  return (
    <>
      <IntroFlag />
      <div id="loader" aria-hidden="true">
        <div className="pane b" />
        <div className="pane a" />
        <div className="in">
          <svg viewBox="0 0 88 88">
            <rect x="6" y="6" width="76" height="76" rx="18" pathLength={1} strokeDasharray="1" strokeDashoffset="1" id="lsq" />
            <rect x="28" y="28" width="32" height="32" rx="6" pathLength={1} strokeDasharray="1" strokeDashoffset="1" id="lsq2" />
          </svg>
          <div className="cnt">
            <span id="lc">0</span>%
          </div>
        </div>
      </div>

      <section id="hero" aria-labelledby="hero-title">
        <div className="stage" id="stage">
          <div className="grid" />
          <div className="wave" style={{ top: '12%', transform: 'rotate(-4deg)' }} />
          <div className="wave" style={{ bottom: '-6%', transform: 'rotate(3deg)' }} />
          <div className="obj o-wave" data-d="0.25">
            <Art name="wave" eager />
          </div>
          <div className="obj o-vr" data-d="0.4">
            <Art name="vr" eager />
          </div>
          <div className="obj o-cube" data-d="1.4">
            <Art name="cube" eager />
          </div>
          <div className="obj o-plane" data-d="1.1">
            <Art name="plane" eager />
          </div>
          <div className="obj o-sheets" data-d="1.7">
            <Art name="sheets" />
          </div>
          <div className="obj o-rocket" data-d="0.9">
            <Art name="rocket" />
          </div>
          <div className="hero-copy" id="hcopy">
            <span className="kick">
              <i /> وكالة برمجيات · منذ {s.founded}
            </span>
            <h1 className="h-big" id="hero-title">
              <span className="ln l1">
                <span>نبني</span>
              </span>
              <span className="ln l2">
                <span>حضورك الرقمي</span>
              </span>
            </h1>
            <p className="hero-sub">متاجر إلكترونية · مواقع شركات · أنظمة إدارة</p>
          </div>
          <div className="scroll-hint" aria-hidden="true">
            <span />
            مرّر للأسفل
          </div>
        </div>
      </section>

      <div className="marq" id="marq" aria-hidden="true">
        <div className="mrow" id="m1">
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>{marquee}</span>
          ))}
        </div>
        <div className="mrow o" id="m2">
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>{marquee}</span>
          ))}
        </div>
      </div>

      <section id="about" aria-labelledby="about-title">
        <div className="wrap about-in">
          <div>
            <h2 className="label" id="about-title">
              من نحن
            </h2>
            <p className="mani" id="mani">
              منذ {s.founded} نصمّم ونبني <span className="hl">متاجر ومواقع وأنظمة</span> لأصحاب المشاريع والشركات. نبدأ بفهم عملك، ثم نبني ما
              يخدمه: واجهة واضحة، وكود متين، وتسليم كامل <span className="hl">باسمك.</span>
            </p>
            <div className="since">
              <div>
                <b>{s.founded}</b>
                <small>بداية العمل</small>
              </div>
              <div>
                <b>3</b>
                <small>مجالات: متاجر · مواقع · أنظمة</small>
              </div>
              <div>
                <b>100%</b>
                <small>الملكية تُسلَّم لك</small>
              </div>
            </div>
          </div>
          <div className="about-art" id="aart">
            <div className="glow" />
            <div className="ring" />
            <div className="ring r2" />
            <span className="dot" />
            <Art name="hand_cube" />
          </div>
        </div>
      </section>

      <section id="services" aria-labelledby="services-title">
        <div className="hz">
          <div className="track" id="track">
            <div className="panel intro">
              <span className="label">الخدمات</span>
              <h2 id="services-title">
                ماذا
                <br />
                نبني لك
              </h2>
              <p>أربع خدمات، وفريق واحد يتابع مشروعك من الفكرة إلى الإطلاق.</p>
              <div className="arrow" aria-hidden="true">
                <i />
                تابع التمرير
              </div>
            </div>
            {SERVICES.map((sv) => (
              <div className="panel" key={sv.n}>
                <div className="p-txt">
                  <span className="p-num">{sv.n} / 04</span>
                  <h3>{sv.title}</h3>
                  <p>{sv.desc}</p>
                  <ul>
                    {sv.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
                <div className="p-art">
                  <span className="big" aria-hidden="true">
                    {sv.n}
                  </span>
                  <Art name={sv.art} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section id="work" aria-labelledby="work-title">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="split-l" id="work-title">
                <span className="ln">
                  <span>من</span>
                </span>
                <span className="ln">
                  <span>أعمالنا</span>
                </span>
              </h2>
              <p>
                مشاريع صمّمناها وبنيناها من البداية إلى الإطلاق. <Link href="/projects">كل الأعمال ←</Link>
              </p>
            </div>
            <div className="stack" id="stack">
              {projects.map((p, i) => (
                <StackCard key={p.id} p={p} i={i} total={projects.length} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="process" aria-labelledby="process-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="split-l" id="process-title">
              <span className="ln">
                <span>من الفكرة</span>
              </span>
              <span className="ln">
                <span>إلى الإطلاق</span>
              </span>
            </h2>
            <p>أربع مراحل واضحة، تعرف في كل واحدة منها ما أُنجز وما بقي.</p>
          </div>
          <div className="proc" id="proc">
            <svg className="path" id="psvg" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#B9D6FF" />
                  <stop offset="1" stopColor="#2E6CC4" />
                </linearGradient>
              </defs>
              <path className="base" id="pbase" />
              <path className="draw" id="pdraw" />
            </svg>
            <Art name="plane" className="plane" id="plane" />
            <ol className="steps">
              {STEPS.map(([n, h, p], i) => (
                <li className="step" data-i={i} key={n}>
                  <div className="n" aria-hidden="true">
                    {n}
                  </div>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="principles" aria-labelledby="principles-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 className="split-l" id="principles-title">
              <span className="ln">
                <span>لماذا</span>
              </span>
              <span className="ln">
                <span>{s.site_name}</span>
              </span>
            </h2>
            <p>مبادئ نلتزم بها في كل مشروع، مهما كان حجمه.</p>
          </div>
          <div className="pgrid">
            {PRINCIPLES.map(([a, h, p]) => (
              <div className="pc" key={h}>
                <span className="sh" />
                <Art name={a} />
                <h3>{h}</h3>
                <p>{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {posts.length > 0 && (
        <section id="blog-latest" aria-labelledby="blog-title">
          <div className="wrap">
            <div className="sec-head">
              <h2 className="split-l" id="blog-title">
                <span className="ln">
                  <span>من</span>
                </span>
                <span className="ln">
                  <span>المدونة</span>
                </span>
              </h2>
              <p>
                مقالات عملية عن المتاجر والمواقع والأنظمة. <Link href="/blog">كل المقالات ←</Link>
              </p>
            </div>
            <div className="bgrid">
              {posts.map((p) => (
                <PostCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="contact" aria-labelledby="contact-title">
        <div className="cbg" id="cbg" />
        <div className="grid" />
        <Art name="statue" className="c-statue l" id="cst" />
        <Art name="chess" className="c-chess" id="cch" />
        <div className="c-in">
          <span className="label">لديك فكرة مشروع؟</span>
          <h2 className="c-big split-l" id="contact-title">
            <span className="ln">
              <span>لنتحدث</span>
            </span>
          </h2>
          <p>أرسل لنا فكرتك، ونحدد موعداً لمناقشتها.</p>
          <div className="c-btns">
            <a className="btn xl mag" href={c.primary} target="_blank" rel="noopener">
              {c.primaryLabel} <span className="ar">←</span>
            </a>
            {c.whatsapp && (
              <a className="btn xl ghost mag" href={c.whatsapp} target="_blank" rel="noopener">
                واتساب
              </a>
            )}
          </div>
        </div>
      </section>
      <HomeMotion />
    </>
  );
}

'use client';
import Image from 'next/image';
import type { Language, Project, Skill } from '@/data/types';
import { profile } from '@/data/profile';
import { copy } from '@/data/copy';
import { skills, skillGroups } from '@/data/skills';
import { LanguageProvider, useLanguage } from './language';
import { SiteHeader, ContactLinks } from './navigation';
import { ProjectSection } from './projects';
import { SkillIcon } from './skill-icon';
import { Flower, Sparkle, CodeDoodle } from './stickers';

export function PortfolioCover() {
  const { language, t } = useLanguage();
  const ar = language === 'ar';
  return <section className="laila-cover" id="top" aria-labelledby="portfolio-title">
    <SiteHeader />
    <div className="laila-hero">
      <div className="hero-copy">
        <span className="hello-label"><span />{ar ? 'أهلًا بك في عالمي الصغير' : 'WELCOME TO MY LITTLE CORNER OF THE INTERNET'}</span>
        <p className="hero-greeting">{ar ? 'مرحبًا، أنا' : 'Hi there, I’m'}<span className="greeting-wave" aria-hidden="true">✦</span></p>
        <h1 id="portfolio-title">{ar ? <>ليلى<br />أحمد<span className="name-period">.</span></> : <>LAILA<br />AHMED<span className="name-period">.</span></>}</h1>
        <div className="hero-role"><span aria-hidden="true">&lt;/&gt;</span><p>{t(profile.title)}<span>{ar ? 'أفكار إبداعية. برمجة بعناية.' : 'Creative mind. Thoughtful code.'}</span></p></div>
        <p className="hero-description">{ar ? 'أحوّل الأفكار إلى تجارب ويب جميلة وسهلة الاستخدام، مع قليل من الإبداع والكثير من الاهتمام بالتفاصيل.' : 'Turning ideas into thoughtful digital experiences. A little creativity, a lot of code, and a love for the details.'}</p>
        <div className="hero-buttons"><a className="button button-blue" href="#work">{ar ? 'استكشف أعمالي' : 'Explore my work'}<span aria-hidden="true">↗</span></a><a className="button button-outline" href="#about">{ar ? 'تعرّف عليّ' : 'A little about me'}<span aria-hidden="true">↘</span></a></div>
        <div className="hero-footnote"><span className="little-heart" aria-hidden="true">♡</span>{ar ? 'صُنع بشغف واهتمام، سطرًا بعد سطر.' : 'Made with curiosity, care & a few cups of coffee.'}</div>
      </div>
      <div className="hero-art" dir="ltr">
        <div className="art-tape tape-top" />
        <div className="art-inner"><span className="art-caption">a girl who loves to code</span><Image className="developer-illustration" src="/images/decor/laila-developer.png" width={1024} height={1536} alt={ar ? 'رسم لفتاة مبرمجة بشعر أسود وجينز أزرق، تحيط بها رسومات تقنية' : 'Illustrated developer with long black hair and blue jeans, surrounded by playful coding doodles'} preload /><div className="art-signature">&lt; made of ideas &amp; a little magic /&gt;</div></div>
        <span className="art-sticker">{ar ? 'أفكار تتحول إلى واقع' : 'ideas → reality'}<span aria-hidden="true">✧</span></span>
        <Flower className="hero-flower" /><Sparkle className="hero-sparkle" />
        <span className="art-note">{ar ? 'هذه أنا، بطريقتي الخاصة' : 'a little bit of me :)'}</span>
      </div>
    </div>
    <div className="hero-bottom"><span>{ar ? 'برمجة بشغف، وتصميم بشخصية.' : 'CODE WITH PURPOSE. CREATE WITH PERSONALITY.'}</span><a href="#about">{ar ? 'اكتشف المزيد' : 'SCROLL TO DISCOVER'}<span aria-hidden="true">↓</span></a></div>
  </section>;
}

function InterestStrip() {
  const { language } = useLanguage();
  const labels = language === 'ar' ? ['تطوير الويب', 'أفكار إبداعية', 'تصميم مدروس', 'اهتمام بالتفاصيل'] : ['WEB DEVELOPMENT', 'CREATIVE THINKING', 'THOUGHTFUL DESIGN', 'A LOVE FOR THE DETAILS'];
  return <div className="interest-strip">{labels.map(label => <span key={label}>{label}<span aria-hidden="true">✳</span></span>)}</div>;
}

export function ProfileSection() {
  const { language, t } = useLanguage();
  const ar = language === 'ar';
  return <section className="laila-about content-width" id="about" aria-labelledby="about-title">
    <div className="about-note"><div className="note-tape" /><CodeDoodle /><p>{ar ? 'فضول دائم،' : 'Always curious,'}<br /><em>{ar ? 'وإبداع مستمر.' : 'always creating.'}</em></p><span>{ar ? 'العقلية وراء البرمجة' : 'THE MIND BEHIND THE CODE'}</span><Flower className="note-flower" /></div>
    <div className="about-copy"><span className="section-kicker">01 / {ar ? 'تعرّف عليّ' : 'A LITTLE ABOUT ME'}</span><h2 id="about-title">{ar ? <>خلف كل سطر،<br /><em>قصة وشخصية.</em></> : <>More than code.<br /><em>A little bit of me.</em></>}</h2><p>{t(profile.bio)}</p><p>{ar ? 'أؤمن بأن أفضل التجارب تبدأ بفهم الفكرة، وتنمو بالاهتمام بكل تفصيل.' : 'I like making the complex feel simple, bringing structure to ideas, and building things that feel good to use.'}</p><div className="about-signature">{t(profile.name)}<span aria-hidden="true">♡</span></div></div>
    <div className="approach-strip">{profile.approach.map((item, i) => <div key={i}><span>0{i + 1}</span><p>{t(item)}</p></div>)}</div>
  </section>;
}

export function SkillsSection() {
  const { language, t } = useLanguage();
  const ar = language === 'ar';
  return <section className="laila-toolkit" id="toolkit" aria-labelledby="toolkit-title"><div className="content-width toolkit-inner"><div className="toolkit-heading"><span className="section-kicker">02 / {ar ? 'أدوات العمل' : 'MY DIGITAL TOOLBOX'}</span><h2 id="toolkit-title">{ar ? <>أدواتي،<br /><em>وإمكانيات كثيرة.</em></> : <>Good tools.<br /><em>Endless possibilities.</em></>}</h2><p>{t(copy.toolkitNote)}</p><Sparkle /></div><div className="toolkit-groups">{(Object.keys(skillGroups) as Skill['group'][]).map(group => <div className="tool-group" key={group}><h3>{t(skillGroups[group])}</h3><ul dir="ltr">{skills.filter(skill => skill.visible && skill.group === group).sort((a, b) => a.order - b.order).map(skill => <li key={skill.id}>{skill.icon && <SkillIcon icon={skill.icon} />}<span>{skill.name}</span></li>)}</ul></div>)}</div></div></section>;
}

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const { language, t } = useLanguage();
  const ar = language === 'ar';
  return <section className="laila-work content-width" id="work" aria-labelledby="work-title"><div className="work-heading"><div><span className="section-kicker">03 / {ar ? 'الأعمال' : 'THINGS I’VE BEEN WORKING ON'}</span><h2 id="work-title">{ar ? <>أفكار تتحول <em>إلى واقع.</em></> : <>A few ideas, <em>brought to life.</em></>}</h2></div><Flower /></div>{projects.some(p => p.status === 'draft') && <p className="draft-notice">{t(copy.draftNotice)}</p>}{projects.length ? <div className="laila-project-grid">{projects.map((project, i) => <ProjectSection key={project.id} project={project} index={i} categoryAnchor={projects.findIndex(p => p.category === project.category) === i} />)}</div> : <div className="laila-empty"><CodeDoodle /><h3>{t(copy.empty)}</h3><p>{t(copy.emptyNote)}</p></div>}</section>;
}

export function ContactSection() {
  const { language, t } = useLanguage();
  const ar = language === 'ar';
  const hasContact = Boolean(profile.email || profile.whatsapp || profile.github || profile.linkedin || profile.resume);
  return <footer className="laila-contact" id="contact" aria-labelledby="contact-title"><div className="content-width"><span className="section-kicker">04 / {ar ? 'لنصنع شيئًا جميلًا' : 'GOOD THINGS START WITH AN IDEA'}</span><Flower /><h2 id="contact-title">{ar ? <>لنصنع شيئًا<br /><em>يستحق الاهتمام.</em></> : <>Let’s make something<br /><em>worth clicking.</em></>}</h2><p>{t(copy.contactNote)}</p>{hasContact ? <ContactLinks /> : <p className="contact-pending">{ar ? 'ستُضاف تفاصيل التواصل قريبًا.' : 'Contact details coming soon.'}</p>}<div className="laila-footer"><a className="footer-brand" href="#top">{t(profile.name)}<span aria-hidden="true">✳</span></a><span>© {profile.year} · {ar ? 'صُنع باهتمام' : 'BUILT WITH CARE & A LITTLE PERSONALITY'}</span><a href="#top">{t(copy.top)}<span aria-hidden="true"> ↑</span></a></div></div></footer>;
}

export function Portfolio({ language, projects }: { language: Language; projects: Project[]; categoryIds: string[] }) {
  return <LanguageProvider language={language}><a className="skip-link" href="#main-content">{language === 'ar' ? copy.skip.ar : copy.skip.en}</a><PortfolioCover /><main id="main-content"><InterestStrip />{profile.sections.profile && <ProfileSection />}<SkillsSection />{profile.sections.projects && <ProjectsSection projects={projects} />}</main>{profile.sections.contact && <ContactSection />}</LanguageProvider>;
}

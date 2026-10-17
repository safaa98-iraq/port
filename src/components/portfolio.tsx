'use client';
import Image from 'next/image';
import type { Language, Project, Skill } from '@/data/types';
import { profile } from '@/data/profile';
import { copy } from '@/data/copy';
import { skills, skillGroups } from '@/data/skills';
import { categories } from '@/data/projects';
import { LanguageProvider, useLanguage } from './language';
import { SiteHeader, ContactLinks } from './navigation';
import { Arrow, FolderGraphic, SelectionFrame } from './graphics';
import { ProjectSection } from './projects';
import { SkillIcon } from './skill-icon';

function SectionMeta({ label, dark = false }: { label?: string; dark?: boolean }) {
  const { t } = useLanguage();
  return <div className={`section-meta ${dark ? 'meta-dark' : ''}`}><span>{label || <>{t(profile.firstName)}<span className="ownership">’s</span> <i>{t(copy.selected)}</i></>}</span><span>{profile.year}</span></div>;
}

export function PortfolioCover() {
  const { language, t } = useLanguage();
  return <section className="portfolio-cover" id="top" aria-labelledby="portfolio-title">
    <SiteHeader />
    <div className="cover-stage">
      <p className="cover-caption">{language === 'en' ? 'Safaa’s' : 'صفاء محمد'}<br /><i>{t(copy.selected)}</i><span className="caption-rule" /></p>
      <div className="hero-folder" dir="ltr">
        <FolderGraphic />
        <div className="folder-badges">{profile.badges.map((badge,i) => <span key={badge} className={`folder-badge badge-${i}`}>{badge}</span>)}</div>
        <span className="folder-label">SELECTED FILES / {profile.year}</span>
      </div>
      <div className="cover-title-row">
        <h1 id="portfolio-title" className="portfolio-title" dir="ltr">Portf<i>olio</i><span className="sr-only"> — {t(profile.name)}, {t(profile.title)}</span></h1>
        <div className="cover-edition"><span>{t(copy.update)} v{profile.version}</span><span className="year-circles" dir="ltr">{String(profile.year).split('').map((n,i) => <span key={i}>{n}</span>)}</span></div>
      </div>
    </div>
    <div className="cover-bottom"><a href={profile.sections.projects ? '#work' : '#about'}>{t(copy.viewWork)} <Arrow /></a><span>{t(copy.scroll)} <span aria-hidden="true">↓</span></span></div>
  </section>;
}

export function IntroSection() {
  const { t } = useLanguage();
  return <section className="intro-section section-pad" aria-labelledby="intro-title">
    <SectionMeta />
    <div className="intro-grid">
      <SelectionFrame className="intro-frame"><h2 id="intro-title">{t(profile.intro.first)}<br />{t(profile.intro.second)}<br /><i>{t(profile.intro.emphasis)}</i> <FolderGraphic className="inline-folder" /></h2></SelectionFrame>
      {profile.introVisual && <div className="intro-visual"><Image src={profile.introVisual} width={profile.introVisualWidth} height={profile.introVisualHeight} alt={t(profile.introVisualAlt)} loading="lazy" /><span className="visual-caption">{t(copy.welcome)} <span aria-hidden="true">↖</span></span></div>}
    </div>
    <div className="intro-bottom"><span>{t(profile.name)}</span><ContactLinks /><span>{t(profile.title)}</span></div>
  </section>;
}

export function SkillsSection() {
  const { t } = useLanguage();
  return <div id="toolkit" className="skills-section">
    <h3>{t(copy.toolkit)} <span aria-hidden="true">↗</span></h3>
    {(Object.keys(skillGroups) as Skill['group'][]).map(group => {
      const items = skills.filter(skill => skill.visible && skill.group === group).sort((a,b) => a.order-b.order);
      return items.length > 0 && <div className="skill-row" key={group}><h4>{t(skillGroups[group])}</h4><ul className="skill-list" dir="ltr">{items.map(skill => <li className="skill-item" key={skill.id}>{skill.icon && <SkillIcon icon={skill.icon} />}<span>{skill.name}</span></li>)}</ul></div>;
    })}
    <p className="toolkit-note">{t(copy.toolkitNote)}</p>
  </div>;
}

export function ProfileSection() {
  const { t } = useLanguage();
  return <section className="profile-section section-pad" id="about" aria-labelledby="about-title">
    <div className="profile-heading"><span className="eyebrow">01 / {t(copy.about)}</span><h2 id="about-title" className="sr-only">{t(copy.about)}</h2><span className="tiny-cross" aria-hidden="true">+</span></div>
    <div className="profile-grid">
      <div className="profile-identity">
        <SelectionFrame className="portrait-frame">
          {profile.image ? <Image src={profile.image} width={640} height={800} alt={t(profile.name)} className="portrait-image" /> : <div className="initials-portrait" aria-label={t(profile.name)}><span className="portrait-reg" aria-hidden="true">FIG. 01</span><span className="portrait-circle" aria-hidden="true" /><span className="initials" dir="ltr" aria-hidden="true">S<span>M</span></span><span className="portrait-foot" aria-hidden="true">THE PERSON BEHIND THE SCREEN</span></div>}
        </SelectionFrame>
        <div className="identity-caption"><strong>{t(profile.name)}</strong><span>{t(profile.title)}</span></div>
      </div>
      <div className="profile-bio">
        <span className="pill">{t(copy.hello)}</span>
        <p className="bio-text">{t(profile.bio)}</p>
        <ContactLinks className="bio-links" />
        {profile.education.length > 0 && <div className="ruled-block"><h3>{t(copy.education)}</h3>{profile.education.map((item,i) => <p key={i}><span>{item.period}</span><br />{t(item.description)}</p>)}</div>}
        {profile.experience.length > 0 && <div className="ruled-block"><h3>{t(copy.experience)}</h3>{profile.experience.map((item,i) => <p key={i}>{item.period}<br />{t(item.description)}</p>)}</div>}
        <div className="ruled-block approach"><h3>{t(copy.approach)}</h3>{profile.approach.map((item,i) => <p key={i}><span className="approach-number">0{i+1}</span>{t(item)}</p>)}</div>
      </div>
      <SkillsSection />
    </div>
  </section>;
}

export function ContentsSection({ categoryIds }: { categoryIds: string[] }) {
  const { t } = useLanguage();
  const fallback = [
    ...(profile.sections.profile ? [{ href: '#about', label: copy.hello }, { href: '#toolkit', label: copy.toolkit }] : []),
    ...(profile.sections.contact ? [{ href: '#contact', label: copy.contact }] : []),
  ];
  const links = categoryIds.length ? categoryIds.map(id => ({ href: `#category-${id}`, label: categories[id] || { en: id } })) : fallback;
  return <section className="contents-section section-pad" aria-labelledby="contents-title">
    <SectionMeta dark />
    <h2 className="contents-title" id="contents-title">{t(copy.contents)} <i>{t(copy.contentsEm)}</i><FolderGraphic outline className="contents-folder" /></h2>
    <div className="contents-grid"><nav className="contents-links" aria-label={t(copy.chapters)}>{links.map((link,i) => <SelectionFrame key={link.href}><a href={link.href}><span className="contents-number">0{i+1}</span><i>{t(link.label)}</i><Arrow diagonal /></a></SelectionFrame>)}</nav>
      <div className="contents-art"><div className="stacked-folders"><FolderGraphic outline /><FolderGraphic /></div><p>{t(copy.contentsNote)}</p></div></div>
    <div className="contents-foot"><span>{t(profile.name)}</span><span>{t(copy.edition)}</span><span>02 — 03</span></div>
  </section>;
}

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const { t } = useLanguage();
  return <section className="projects-section" id="work" aria-labelledby="work-title">
    <div className="projects-heading section-pad"><span className="eyebrow">03 / {t(copy.selected)}</span><h2 id="work-title">{t(copy.projects)} <i>{t(copy.projectsEm)}</i><Arrow /></h2>{projects.some(p => p.status === 'draft') && <p className="draft-notice">{t(copy.draftNotice)}</p>}</div>
    {projects.length ? projects.map((project,i) => <ProjectSection key={project.id} project={project} index={i} categoryAnchor={projects.findIndex(p => p.category === project.category) === i} />) : <div className="empty-work section-pad"><FolderGraphic outline /><div><h3>{t(copy.empty)}</h3><p>{t(copy.emptyNote)}</p></div><span className="empty-index" aria-hidden="true">( Soon )</span></div>}
  </section>;
}

export function ContactSection() {
  const { t } = useLanguage();
  return <footer className="contact-section section-pad" id="contact" aria-labelledby="contact-title"><div className="contact-top"><span className="eyebrow">04 / {t(copy.contact)}</span><span>{t(profile.title)} <span aria-hidden="true">↗</span></span></div><h2 id="contact-title">{t(copy.contactTitle)}<br /><i>{t(copy.contactEm)}</i><span className="contact-asterisk" aria-hidden="true">✳</span></h2><div className="contact-lower"><p>{t(copy.contactNote)}</p><ContactLinks /></div><div className="footer-rule"><span>© {profile.year} {t(profile.name)}</span><span>{t(copy.selected)} / v{profile.version}</span><a href="#top">{t(copy.top)} <span aria-hidden="true">↑</span></a></div></footer>;
}

export function Portfolio({ language, projects, categoryIds }: { language: Language; projects: Project[]; categoryIds: string[] }) {
  return <LanguageProvider language={language}><a className="skip-link" href="#main-content">{language === 'ar' ? copy.skip.ar : copy.skip.en}</a><PortfolioCover /><main id="main-content">
    {profile.sections.intro && <IntroSection />}
    {profile.sections.profile && <ProfileSection />}
    {profile.sections.contents && <ContentsSection categoryIds={categoryIds} />}
    {profile.sections.projects && <ProjectsSection projects={projects} />}
  </main>{profile.sections.contact && <ContactSection />}</LanguageProvider>;
}

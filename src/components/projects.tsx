'use client';
import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Language, Project, ProjectImage } from '@/data/types';
import { profile } from '@/data/profile';
import { categories } from '@/data/projects';
import { copy } from '@/data/copy';
import { Arrow, FolderGraphic } from './graphics';
import { LanguageProvider, useLanguage } from './language';
import { SiteHeader } from './navigation';

export function BrowserFrame({ children, label }: { children: ReactNode; label: string }) {
  return <div className="browser-frame"><div className="browser-chrome" aria-hidden="true"><span className="browser-dots"><i /><i /><i /></span><span>{label}</span><span>↗</span></div>{children}</div>;
}

export function ProjectLightbox({ images, activeIndex, onClose }: { images: ProjectImage[]; activeIndex: number; onClose: () => void }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(activeIndex);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    function keys(event: KeyboardEvent) {
      if (event.key === 'ArrowRight') setIndex(i => (i + 1) % images.length);
      if (event.key === 'ArrowLeft') setIndex(i => (i - 1 + images.length) % images.length);
    }
    document.addEventListener('keydown', keys);
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', keys);
      previousFocus?.focus();
    };
  }, [images.length]);
  const current = images[index];
  return <dialog className="project-lightbox" ref={dialog} onCancel={event => { event.preventDefault(); closeRef.current(); }} onClick={event => { if (event.target === event.currentTarget) closeRef.current(); }} aria-label={t(copy.gallery)}>
    <div className="lightbox-toolbar"><span dir="ltr">{index+1} / {images.length}</span><button autoFocus onClick={() => closeRef.current()} aria-label={t(copy.closeImage)}>×</button></div>
    <div className="lightbox-content"><Image src={current.src} width={current.width} height={current.height} alt={t(current.alt)} className="lightbox-image" />{current.caption && <p>{t(current.caption)}</p>}</div>
    {images.length > 1 && <div className="lightbox-navigation" dir="ltr"><button onClick={() => setIndex((index-1+images.length)%images.length)} aria-label={t(copy.previousImage)}>←</button><button onClick={() => setIndex((index+1)%images.length)} aria-label={t(copy.nextImage)}>→</button></div>}
  </dialog>;
}

export function MobileGallery({ images }: { images: ProjectImage[] }) {
  return <div className="mobile-gallery" aria-hidden="true">{Array.from({ length: 3 }, (_,column) => <div className="mobile-column" key={column}>{Array.from({ length: 3 }, (_,row) => {
    const image = images[(column+row) % images.length];
    return <div className="mobile-device" key={row}><div className="mobile-island" /><Image src={image.src} width={image.width} height={image.height} alt="" loading="lazy" /></div>;
  })}</div>)}</div>;
}

function ImageButton({ image, onClick, className = '' }: { image: ProjectImage; onClick: () => void; className?: string }) {
  const { t } = useLanguage();
  return <button className={`project-image-button ${className}`} onClick={onClick} aria-label={`${t(copy.enlarge)}: ${t(image.alt)}`}><Image src={image.src} width={image.width} height={image.height} alt={t(image.alt)} loading="lazy" /><span className="enlarge-label" aria-hidden="true">↗</span></button>;
}

export function ProjectVisual({ project, includeGallery = true }: { project: Project; includeGallery?: boolean }) {
  const { t } = useLanguage();
  const [active, setActive] = useState<number | null>(null);
  const images = [...(project.coverImage ? [project.coverImage] : []), ...project.gallery];
  if (!images.length) return process.env.NODE_ENV === 'development' ? <div className="project-placeholder"><FolderGraphic outline /><span>{t(copy.addImages)}</span><small>{t(copy.placeholderNote)}</small></div> : null;
  const mainImage = images[0];
  const main = <ImageButton image={mainImage} onClick={() => setActive(0)} />;
  return <>
    <div className={`project-visual layout-${project.layout}`}>
      {project.layout === 'browser' ? <BrowserFrame label={project.title}>{main}</BrowserFrame> : project.layout === 'mobile-grid' ? <><MobileGallery images={images} /><div className="straight-preview">{main}</div></> : project.layout === 'desktop' ? <div className="desktop-device"><div className="desktop-screen">{main}</div><div className="desktop-base" /></div> : main}
    </div>
    {includeGallery && images.length > 1 && <div className="project-gallery">{images.slice(1).map((image,i) => <figure key={`${image.src}-${i}`}><ImageButton image={image} onClick={() => setActive(i+1)} />{image.caption && <figcaption>{t(image.caption)}</figcaption>}</figure>)}</div>}
    {active !== null && <ProjectLightbox images={images} activeIndex={active} onClose={() => setActive(null)} />}
  </>;
}

function ProjectMeta({ project }: { project: Project }) {
  const { t } = useLanguage();
  return <div className="project-meta"><span>{t(categories[project.category] || { en: project.category })}</span>{project.year && <span>{project.year}</span>}{project.role && <span>{t(project.role)}</span>}{project.technologies.length > 0 && <span dir="ltr">{project.technologies.join(' / ')}</span>}</div>;
}
function ProjectLinks({ project }: { project: Project }) {
  const { t } = useLanguage();
  if (!project.liveUrl && !project.githubUrl) return null;
  return <div className="project-external-links">{project.liveUrl && <a href={project.liveUrl}>{t(copy.live)} <Arrow diagonal /></a>}{project.githubUrl && <a href={project.githubUrl}>{t(copy.source)} <Arrow diagonal /></a>}</div>;
}

export function ProjectSection({ project, index, categoryAnchor }: { project: Project; index: number; categoryAnchor?: boolean }) {
  const { t, home } = useLanguage();
  return <article className={`project-section project-${project.background} ${project.layout === 'split' ? 'project-split' : ''}`} id={categoryAnchor ? `category-${project.category}` : undefined} aria-labelledby={`title-${project.id}`}>
    <div className="project-info"><div className="project-index"><span>{String(index+1).padStart(2,'0')}</span>{project.status === 'draft' && <span className="draft-tag">{t(copy.draft)}</span>}</div><h3 id={`title-${project.id}`}>{project.title}</h3><ProjectMeta project={project} /><p className="project-summary">{t(project.summary)}</p><a className="text-link" href={`${home}projects/${project.slug}/`}>{t(copy.details)} <Arrow diagonal /></a><ProjectLinks project={project} /></div>
    <div className="project-art"><ProjectVisual project={project} /></div>
  </article>;
}

export function ProjectDetail({ language, project, next }: { language: Language; project: Project; next?: Project }) {
  return <LanguageProvider language={language}><DetailContent project={project} next={next} /></LanguageProvider>;
}
function DetailContent({ project, next }: { project: Project; next?: Project }) {
  const { t, home } = useLanguage();
  return <div className="detail-page" id="top"><a className="skip-link" href="#project-main">{t(copy.skip)}</a><SiteHeader projectPath={`projects/${project.slug}/`} /><main id="project-main"><div className="detail-header section-pad"><a className="back-link" href={`${home}#work`}>← {t(copy.back)}</a>{project.status === 'draft' && <p className="draft-tag">{t(copy.draft)}</p>}<h1>{project.title}</h1><p className="detail-summary">{t(project.summary)}</p><ProjectMeta project={project} /><ProjectLinks project={project} /></div><div className={`detail-visual project-${project.background}`}><ProjectVisual project={project} includeGallery={false} /></div>
    <div className="detail-story section-pad">{project.problem && <section><h2>{t(copy.problem)}</h2><p>{t(project.problem)}</p></section>}{project.contribution && <section><h2>{t(copy.contribution)}</h2><p>{t(project.contribution)}</p></section>}{project.features.length > 0 && <section><h2>{t(copy.features)}</h2><ul>{project.features.map((f,i) => <li key={i}>{t(f)}</li>)}</ul></section>}{project.gallery.length > 0 && <section className="detail-gallery"><h2>{t(copy.gallery)}</h2><ProjectVisual project={{ ...project, coverImage: project.gallery[0], gallery: project.gallery.slice(1), layout: 'full-bleed' }} /></section>}{project.technologies.length > 0 && <section><h2>{t(copy.technologies)}</h2><p dir="ltr">{project.technologies.join(' / ')}</p></section>}</div>
    {next && <a className="next-project section-pad" href={`${home}projects/${next.slug}/`}><span>{t(copy.nextProject)}</span><strong>{next.title}</strong><Arrow diagonal /></a>}
    </main><footer className="detail-footer section-pad"><span>{profile.year} / {t(profile.name)}</span><a href={`${home}#work`}>{t(copy.back)} ↗</a></footer></div>;
}

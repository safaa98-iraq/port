import Link from 'next/link';
import { listProjects } from '@/lib/repo';
import { analyzeSeo } from '@/lib/seo-check';
import { ScoreRing } from '@/components/admin/seo-panel';
import { Thumb } from '@/components/admin/media-tools';
import { createProject, moveProject } from '../../actions';

export default function ProjectsAdmin() {
  const projects = listProjects();
  return (
    <div>
      <div className="page-head">
        <h1>المشاريع</h1>
        <form action={createProject}><button className="abtn primary">+ مشروع جديد</button></form>
      </div>
      <p className="muted">الترتيب هنا هو ترتيب الظهور في الموقع.</p>
      <div className="plist">
        {projects.map((p, i) => {
          const score = analyzeSeo({
            type: 'project', title: p.title, slug: p.slug, seoTitle: p.seo_title, seoDescription: p.seo_description, excerpt: p.summary,
            body: p.body, focusKeyword: p.focus_keyword, hasCover: !!p.cover, coverAlt: p.cover?.alt || '',
            galleryCount: p.gallery.length, galleryMissingAlt: p.gallery.filter((g) => !g.alt).length,
          }).score;
          return (
            <div className="prow" key={p.id}>
              <div className="prow-thumb" style={{ background: p.color1 }}>{p.cover ? <Thumb m={p.cover} /> : null}</div>
              <div className="prow-info">
                <Link href={`/admin/projects/${p.id}`}><b>{p.title}</b></Link>
                <small>{p.kind} · {p.gallery.length} وسائط{p.featured ? ' · في الرئيسية' : ''}</small>
              </div>
              <span className={`badge ${p.status}`}>{p.status === 'published' ? 'منشور' : 'مسودة'}</span>
              <ScoreRing score={score} size={40} />
              <div className="gal-tools">
                <form action={moveProject.bind(null, p.id, -1)}><button className="icon" disabled={i === 0} aria-label="لأعلى">↑</button></form>
                <form action={moveProject.bind(null, p.id, 1)}><button className="icon" disabled={i === projects.length - 1} aria-label="لأسفل">↓</button></form>
                <Link className="abtn" href={`/admin/projects/${p.id}`}>تحرير</Link>
              </div>
            </div>
          );
        })}
        {!projects.length && <p className="muted">لا توجد مشاريع بعد.</p>}
      </div>
    </div>
  );
}

import Link from 'next/link';
import type { ProjectFull } from '@/lib/types';
import { splitTags } from '@/lib/types';
import { AnyMedia } from './media';

export function ScreenMock({ p }: { p: Pick<ProjectFull, 'title' | 'color1' | 'tags'> }) {
  const dash = /لوحة|نظام|بيانات|إحصائيات/.test(p.tags);
  if (dash)
    return (
      <div className="mk dash" aria-hidden="true">
        <div className="side">
          <u />
          <u />
          <u />
          <u />
          <u />
        </div>
        <div className="main">
          <div className="kpis">
            <div />
            <div />
            <div />
          </div>
          <div className="chart">
            {[40, 62, 48, 80, 56, 90, 70, 96].map((h, i) => (
              <u key={i} style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>
    );
  return (
    <div className="mk" aria-hidden="true" style={{ background: '#F3F6FB', color: '#0B1D3A' }}>
      <div className="nav">
        <b>{p.title}</b>
        <i>
          <u />
          <u />
          <u />
        </i>
      </div>
      <div className="hero" style={{ background: `linear-gradient(120deg, ${p.color1}22, ${p.color1}55)` }}>
        <s />
        <s />
        <em style={{ background: p.color1 }} />
      </div>
      <div className="row">
        {['#DCE7FA', '#C9DBF7', '#E5EDFB', '#D3E1F8'].map((c) => (
          <div key={c} style={{ background: c }} />
        ))}
      </div>
    </div>
  );
}

export function Browser({ p, priority }: { p: ProjectFull; priority?: boolean }) {
  const host = p.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <div className="browser">
      <div className="bar" aria-hidden="true">
        <i />
        <i />
        <i />
        <span>{host || '—'}</span>
      </div>
      <div className="scr">
        {p.cover ? (
          <AnyMedia m={{ ...p.cover, alt: p.cover.alt || `واجهة ${p.title}` }} autoPlay sizes="(max-width: 860px) 90vw, 55vw" priority={priority} />
        ) : (
          <ScreenMock p={p} />
        )}
      </div>
    </div>
  );
}

export function StackCard({ p, i, total }: { p: ProjectFull; i: number; total: number }) {
  return (
    <article className="wcard">
      <div className="w-shot" style={{ ['--c1' as string]: p.color1, ['--c2' as string]: p.color2 }}>
        <div className="bgw" />
        {p.concept ? <span className="w-badge">تصميم مفهوم</span> : null}
        <Browser p={p} />
      </div>
      <div className="w-info">
        <div className="w-idx">
          <span>{p.kind}</span>
          <span>
            {String(i + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>
        <h3>
          <Link href={`/projects/${p.slug}`}>{p.title}</Link>
        </h3>
        <p>{p.summary}</p>
        <div className="tags">
          {splitTags(p.tags).map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        <Link className="w-link" href={`/projects/${p.slug}`}>
          تفاصيل المشروع <span>←</span>
        </Link>
      </div>
    </article>
  );
}

export function GridCard({ p }: { p: ProjectFull }) {
  return (
    <article className="pcard reveal">
      <Link href={`/projects/${p.slug}`} className="pcard-shot" style={{ ['--c1' as string]: p.color1, ['--c2' as string]: p.color2 }} aria-label={p.title}>
        <Browser p={p} />
        {p.concept ? <span className="w-badge">تصميم مفهوم</span> : null}
      </Link>
      <div className="pcard-info">
        <span className="pcard-kind">{p.kind}</span>
        <h2>
          <Link href={`/projects/${p.slug}`}>{p.title}</Link>
        </h2>
        <p>{p.summary}</p>
      </div>
    </article>
  );
}

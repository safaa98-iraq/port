import Link from 'next/link';
import type { PostFull } from '@/lib/types';
import { splitTags } from '@/lib/types';
import { formatDate, readingMinutes } from '@/lib/text';
import { AnyMedia } from './media';
import { Art } from './art';

const FALLBACK = ['cube', 'sheets', 'plane', 'chart', 'magnifier', 'rocket'];

export function PostCard({ p, priority }: { p: PostFull; priority?: boolean }) {
  const tag = splitTags(p.tags)[0];
  return (
    <article className="bcard">
      <Link href={`/blog/${p.slug}`} className="bcard-shot" tabIndex={-1} aria-hidden="true">
        {p.cover ? (
          <AnyMedia m={p.cover} autoPlay sizes="(max-width: 760px) 92vw, 30vw" priority={priority} />
        ) : (
          <span className="bcard-art">
            <Art name={FALLBACK[p.id % FALLBACK.length]} />
          </span>
        )}
      </Link>
      <div className="bcard-info">
        <div className="bcard-meta">
          {tag && <span className="chip">{tag}</span>}
          <time dateTime={p.published_at || undefined}>{formatDate(p.published_at)}</time>
          <span>· {readingMinutes(p.body)} د قراءة</span>
        </div>
        <h3>
          <Link href={`/blog/${p.slug}`}>{p.title}</Link>
        </h3>
        <p>{p.excerpt}</p>
      </div>
    </article>
  );
}

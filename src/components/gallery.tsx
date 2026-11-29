'use client';
import { useCallback, useEffect, useState } from 'react';
import { mediaUrl, srcSet, bestVariant } from '@/lib/media-url';

type Item = {
  id: number;
  kind: 'image' | 'video';
  path: string;
  width: number | null;
  height: number | null;
  alt: string;
  caption: string;
  variants: { w: number; h: number; path: string }[];
};

export function Gallery({ items, title }: { items: Item[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') setOpen((o) => (o === null ? o : (o + 1) % items.length));
      if (e.key === 'ArrowRight') setOpen((o) => (o === null ? o : (o - 1 + items.length) % items.length));
    };
    addEventListener('keydown', k);
    window.__lenis?.stop();
    return () => {
      removeEventListener('keydown', k);
      window.__lenis?.start();
    };
  }, [open, items.length, close]);
  if (!items.length) return null;
  const cur = open === null ? null : items[open];
  return (
    <>
      <div className="gallery">
        {items.map((m, i) => {
          const v = bestVariant(m, 960);
          return (
            <figure key={m.id} className={`g-item reveal ${m.kind}`}>
              {m.kind === 'video' ? (
                <video src={mediaUrl(m.path)} controls playsInline preload="metadata" aria-label={m.alt || title} />
              ) : (
                <button type="button" onClick={() => setOpen(i)} aria-label={`تكبير: ${m.alt || title}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mediaUrl(v?.path || m.path)}
                    srcSet={m.variants.length ? srcSet(m) : undefined}
                    sizes="(max-width: 760px) 92vw, 45vw"
                    width={v?.w || m.width || undefined}
                    height={v?.h || m.height || undefined}
                    alt={m.alt || `${title} — صورة ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              )}
              {m.caption && <figcaption>{m.caption}</figcaption>}
            </figure>
          );
        })}
      </div>
      {cur && cur.kind === 'image' && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={cur.alt || title} onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mediaUrl(bestVariant(cur, 2400)?.path || cur.path)} alt={cur.alt || title} onClick={(e) => e.stopPropagation()} />
          <button type="button" className="lb-close" onClick={close} aria-label="إغلاق">
            ×
          </button>
          {items.length > 1 && (
            <>
              <button type="button" className="lb-prev" aria-label="السابق" onClick={(e) => (e.stopPropagation(), setOpen((open! - 1 + items.length) % items.length))}>
                →
              </button>
              <button type="button" className="lb-next" aria-label="التالي" onClick={(e) => (e.stopPropagation(), setOpen((open! + 1) % items.length))}>
                ←
              </button>
            </>
          )}
          {cur.caption && <p className="lb-cap">{cur.caption}</p>}
        </div>
      )}
    </>
  );
}

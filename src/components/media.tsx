import { mediaUrl, srcSet, bestVariant, type MediaLike } from '@/lib/media-url';

type M = MediaLike & { alt: string; mime?: string };

export function Img({
  m,
  sizes = '(max-width: 760px) 100vw, 60vw',
  className,
  priority,
  alt,
}: {
  m: M;
  sizes?: string;
  className?: string;
  priority?: boolean;
  alt?: string;
}) {
  const v = bestVariant(m, 960);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={mediaUrl(v?.path || m.path)}
      srcSet={m.variants.length ? srcSet(m) : undefined}
      sizes={m.variants.length ? sizes : undefined}
      width={v?.w || m.width || undefined}
      height={v?.h || m.height || undefined}
      alt={alt ?? m.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
    />
  );
}

export function Video({ m, autoPlay, className }: { m: M; autoPlay?: boolean; className?: string }) {
  return (
    <video
      className={className}
      src={mediaUrl(m.path)}
      aria-label={m.alt || undefined}
      controls={!autoPlay}
      autoPlay={autoPlay}
      muted={autoPlay}
      loop={autoPlay}
      playsInline
      preload="metadata"
      width={m.width || undefined}
      height={m.height || undefined}
    />
  );
}

export function AnyMedia(props: { m: M; autoPlay?: boolean; sizes?: string; className?: string; priority?: boolean }) {
  return props.m.kind === 'video' ? <Video m={props.m} autoPlay={props.autoPlay} className={props.className} /> : <Img {...props} />;
}

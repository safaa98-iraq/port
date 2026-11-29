/** Media URL helpers, safe on server and client. */
export type MediaLike = {
  kind: 'image' | 'video';
  path: string;
  width: number | null;
  height: number | null;
  variants: { w: number; h: number; path: string }[];
};

export const mediaUrl = (p: string) => '/media/' + p.split('/').map(encodeURIComponent).join('/');

export function bestVariant(m: MediaLike, target: number) {
  if (!m.variants.length) return null;
  return m.variants.find((v) => v.w >= target) || m.variants[m.variants.length - 1];
}

export function srcSet(m: MediaLike) {
  return m.variants.map((v) => `${mediaUrl(v.path)} ${v.w}w`).join(', ');
}

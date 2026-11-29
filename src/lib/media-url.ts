/** Media URL helpers, safe on server and client. */
import { BASE_PATH } from './types';

export type MediaLike = {
  kind: 'image' | 'video';
  path: string;
  width: number | null;
  height: number | null;
  variants: { w: number; h: number; path: string }[];
};

export const withBase = (p: string) => (p.startsWith('/') ? BASE_PATH + p : p);
export const mediaUrl = (p: string) => BASE_PATH + '/' + p.split('/').map(encodeURIComponent).join('/');

export function bestVariant(m: MediaLike, target: number) {
  if (!m.variants.length) return null;
  return m.variants.find((v) => v.w >= target) || m.variants[m.variants.length - 1];
}

export function srcSet(m: MediaLike) {
  return m.variants.map((v) => `${mediaUrl(v.path)} ${v.w}w`).join(', ');
}

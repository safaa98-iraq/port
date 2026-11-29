/** In-browser image processing: resize to WebP variants before committing to the repo. */

export const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};
export const VIDEO_TYPES: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};
export const MAX_IMAGE = 25 * 1024 * 1024;
/** GitHub rejects files over 100 MB. */
export const MAX_VIDEO = 95 * 1024 * 1024;
const WIDTHS = [480, 960, 1600, 2400];

export type Processed = {
  width: number;
  height: number;
  animated: boolean;
  variants: { w: number; h: number; blob: Blob; ext: string; mime: string }[];
};

export async function processImage(file: File): Promise<Processed> {
  if (file.type === 'image/gif') {
    const bmp = await createImageBitmap(file);
    const r = { width: bmp.width, height: bmp.height, animated: true, variants: [{ w: bmp.width, h: bmp.height, blob: file as Blob, ext: 'gif', mime: 'image/gif' }] };
    bmp.close();
    return r;
  }
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const { width, height } = bmp;
  const variants: Processed['variants'] = [];
  for (const target of WIDTHS) {
    const w = Math.min(target, width);
    const h = Math.round((height * w) / width);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('encode'))), 'image/webp', 0.82));
    variants.push({ w, h, blob, ext: 'webp', mime: 'image/webp' });
    if (w === width) break;
  }
  bmp.close();
  return { width, height, animated: false, variants };
}

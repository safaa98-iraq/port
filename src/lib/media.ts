import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { db, UPLOAD_DIR } from './db';
import type { Variant } from './repo';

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
export const MAX_VIDEO = 500 * 1024 * 1024;
const WIDTHS = [480, 960, 1600, 2400];

export function newUploadTarget(ext: string) {
  const d = new Date();
  const rel = path.posix.join(
    String(d.getUTCFullYear()),
    String(d.getUTCMonth() + 1).padStart(2, '0'),
    `${crypto.randomBytes(9).toString('base64url')}.${ext}`,
  );
  const abs = path.join(UPLOAD_DIR, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  return { rel, abs };
}

/** Registers a file already written to disk. Images get WebP variants for srcset. */
export async function registerUpload(opts: { rel: string; abs: string; mime: string; originalName: string; alt?: string }) {
  const size = fs.statSync(opts.abs).size;
  const isImage = opts.mime in IMAGE_TYPES;
  let width: number | null = null;
  let height: number | null = null;
  const variants: Variant[] = [];
  if (isImage) {
    const img = sharp(opts.abs, { animated: opts.mime === 'image/gif' });
    const meta = await img.metadata();
    width = meta.width ?? null;
    height = meta.pageHeight ?? meta.height ?? null;
    if (opts.mime !== 'image/gif' && width && height) {
      const base = opts.rel.replace(/\.[^.]+$/, '');
      for (const w of WIDTHS) {
        const tw = Math.min(w, width);
        const rel = `${base}-${tw}.webp`;
        const info = await sharp(opts.abs).rotate().resize({ width: tw }).webp({ quality: 82 }).toFile(path.join(UPLOAD_DIR, rel));
        variants.push({ w: info.width, h: info.height, path: rel });
        if (tw === width) break;
      }
    }
  }
  const r = db()
    .prepare(
      'INSERT INTO media (kind, path, original_name, mime, size, width, height, alt, variants) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run(isImage ? 'image' : 'video', opts.rel, opts.originalName.slice(0, 200), opts.mime, size, width, height, opts.alt ?? '', JSON.stringify(variants));
  return Number(r.lastInsertRowid);
}

export function deleteMediaFiles(rel: string, variants: Variant[]) {
  for (const p of [rel, ...variants.map((v) => v.path)]) {
    const abs = path.join(UPLOAD_DIR, p);
    if (abs.startsWith(UPLOAD_DIR)) fs.rmSync(abs, { force: true });
  }
}

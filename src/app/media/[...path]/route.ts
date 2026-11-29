import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { UPLOAD_DIR } from '@/lib/db';

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif',
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime',
};

export async function GET(req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  const parts = (await ctx.params).path.map((p) => decodeURIComponent(p));
  if (parts.some((p) => p === '..' || p.includes('/') || p.includes('\\'))) return new Response('Not found', { status: 404 });
  const abs = path.join(UPLOAD_DIR, ...parts);
  if (!abs.startsWith(UPLOAD_DIR + path.sep)) return new Response('Not found', { status: 404 });
  let stat: fs.Stats;
  try {
    stat = fs.statSync(abs);
    if (!stat.isFile()) throw 0;
  } catch {
    return new Response('Not found', { status: 404 });
  }
  const ext = path.extname(abs).slice(1).toLowerCase();
  const type = TYPES[ext] || 'application/octet-stream';
  const etag = `"${stat.size.toString(36)}-${stat.mtimeMs.toString(36)}"`;
  const base: Record<string, string> = {
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    ETag: etag,
    'X-Content-Type-Options': 'nosniff',
  };
  if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: base });

  const range = req.headers.get('range');
  if (range) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    let start = m && m[1] ? parseInt(m[1], 10) : NaN;
    let end = m && m[2] ? parseInt(m[2], 10) : NaN;
    if (isNaN(start)) {
      start = Math.max(0, stat.size - (isNaN(end) ? 0 : end));
      end = stat.size - 1;
    }
    if (isNaN(end) || end >= stat.size) end = stat.size - 1;
    if (start > end || start >= stat.size)
      return new Response(null, { status: 416, headers: { ...base, 'Content-Range': `bytes */${stat.size}` } });
    const stream = Readable.toWeb(fs.createReadStream(abs, { start, end })) as ReadableStream;
    return new Response(stream, {
      status: 206,
      headers: { ...base, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': String(end - start + 1) },
    });
  }
  const stream = Readable.toWeb(fs.createReadStream(abs)) as ReadableStream;
  return new Response(stream, { headers: { ...base, 'Content-Length': String(stat.size) } });
}

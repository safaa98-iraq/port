import fs from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import Busboy from 'busboy';
import { getAdmin } from '@/lib/auth';
import { IMAGE_TYPES, VIDEO_TYPES, MAX_IMAGE, MAX_VIDEO, newUploadTarget, registerUpload } from '@/lib/media';
import { getMedia } from '@/lib/repo';
import { db } from '@/lib/db';

export const maxDuration = 300;

type Saved = { rel: string; abs: string; mime: string; name: string; tooBig: boolean };

export async function POST(req: Request) {
  if (!(await getAdmin())) return Response.json({ error: 'غير مصرح' }, { status: 401 });
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return Response.json({ error: 'طلب غير مسموح' }, { status: 403 });
  const ct = req.headers.get('content-type') || '';
  if (!ct.includes('multipart/form-data') || !req.body) return Response.json({ error: 'صيغة غير صحيحة' }, { status: 400 });

  const saved: Saved[] = [];
  const rejected: string[] = [];
  const fields: Record<string, string> = {};
  const writes: Promise<void>[] = [];

  const bb = Busboy({ headers: { 'content-type': ct }, limits: { fileSize: MAX_VIDEO, files: 30 } });
  bb.on('field', (k, v) => (fields[k] = v));
  bb.on('file', (_name, file, info) => {
    const mime = info.mimeType;
    const ext = IMAGE_TYPES[mime] || VIDEO_TYPES[mime];
    if (!ext) {
      rejected.push(`${info.filename}: نوع غير مدعوم`);
      file.resume();
      return;
    }
    const t = newUploadTarget(ext);
    const rec: Saved = { ...t, mime, name: info.filename || 'file', tooBig: false };
    let bytes = 0;
    const limit = IMAGE_TYPES[mime] ? MAX_IMAGE : MAX_VIDEO;
    file.on('data', (c: Buffer) => {
      bytes += c.length;
      if (bytes > limit) rec.tooBig = true;
    });
    file.on('limit', () => (rec.tooBig = true));
    saved.push(rec);
    writes.push(pipeline(file, fs.createWriteStream(t.abs)));
  });
  const done = new Promise<void>((res, rej) => {
    bb.on('close', res);
    bb.on('error', rej);
  });
  await pipeline(Readable.fromWeb(req.body as import('node:stream/web').ReadableStream), bb);
  await done;
  await Promise.all(writes);

  const items = [];
  for (const s of saved) {
    if (s.tooBig) {
      fs.rmSync(s.abs, { force: true });
      rejected.push(`${s.name}: الحجم أكبر من المسموح`);
      continue;
    }
    try {
      const id = await registerUpload({ rel: s.rel, abs: s.abs, mime: s.mime, originalName: s.name, alt: fields.alt || '' });
      if (fields.projectId) {
        const pid = Number(fields.projectId);
        const max = (db().prepare('SELECT COALESCE(MAX(sort_order), -1) m FROM project_media WHERE project_id = ?').get(pid) as { m: number }).m;
        db().prepare('INSERT OR IGNORE INTO project_media (project_id, media_id, sort_order) VALUES (?, ?, ?)').run(pid, id, max + 1);
      }
      items.push(getMedia(id));
    } catch (e) {
      fs.rmSync(s.abs, { force: true });
      rejected.push(`${s.name}: تعذرت معالجة الملف`);
      console.error(e);
    }
  }
  return Response.json({ items, rejected });
}

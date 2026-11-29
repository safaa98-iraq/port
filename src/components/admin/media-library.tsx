'use client';
import { useState, useTransition } from 'react';
import { deleteMedia, updateMediaAlt } from '@/app/admin/actions';
import type { Media } from '@/lib/repo';
import { mediaUrl } from '@/lib/media-url';
import { Thumb, Uploader } from './media-tools';

const fmt = (b: number) => (b > 1048576 ? `${(b / 1048576).toFixed(1)} م.ب` : `${Math.round(b / 1024)} ك.ب`);

export function MediaLibrary({ initial }: { initial: Media[] }) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<'all' | 'image' | 'video' | 'noalt'>('all');
  const [sel, setSel] = useState<Media | null>(null);
  const [alt, setAlt] = useState('');
  const [msg, setMsg] = useState('');
  const [pending, start] = useTransition();
  const shown = items.filter((m) => (filter === 'all' ? true : filter === 'noalt' ? m.kind === 'image' && !m.alt : m.kind === filter));
  const open = (m: Media) => {
    setSel(m);
    setAlt(m.alt);
    setMsg('');
  };
  return (
    <div className="lib">
      <Uploader onUploaded={(n) => setItems((x) => [...n, ...x])} />
      <div className="filters">
        {(
          [
            ['all', `الكل (${items.length})`],
            ['image', 'صور'],
            ['video', 'فيديو'],
            ['noalt', `بلا نص بديل (${items.filter((m) => m.kind === 'image' && !m.alt).length})`],
          ] as const
        ).map(([k, l]) => (
          <button key={k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>
            {l}
          </button>
        ))}
      </div>
      <div className="lib-grid">
        {shown.map((m) => (
          <button key={m.id} className={`pick ${sel?.id === m.id ? 'sel' : ''}`} onClick={() => open(m)}>
            <Thumb m={m} />
            {m.kind === 'video' && <span className="tag-v">فيديو</span>}
            {m.kind === 'image' && !m.alt && <span className="tag-alt">بلا نص بديل</span>}
          </button>
        ))}
      </div>
      {sel && (
        <div className="drawer" role="dialog" aria-label="تفاصيل الملف">
          <div className="drawer-head">
            <b>تفاصيل الملف</b>
            <button className="abtn" onClick={() => setSel(null)}>
              إغلاق
            </button>
          </div>
          {sel.kind === 'video' ? <video src={mediaUrl(sel.path)} controls className="drawer-prev" /> : <Thumb m={sel} size={960} />}
          <dl className="meta">
            <dt>الاسم</dt>
            <dd dir="ltr">{sel.original_name}</dd>
            <dt>الحجم</dt>
            <dd>{fmt(sel.size)}</dd>
            {sel.width && (
              <>
                <dt>الأبعاد</dt>
                <dd dir="ltr">
                  {sel.width}×{sel.height}
                </dd>
              </>
            )}
            <dt>الرابط</dt>
            <dd>
              <input readOnly value={mediaUrl(sel.path)} dir="ltr" onFocus={(e) => e.target.select()} />
            </dd>
          </dl>
          <label className="form">
            النص البديل (يصف الصورة لمحركات البحث وقارئات الشاشة)
            <textarea rows={3} value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="مثال: الصفحة الرئيسية لمتجر بازار على الهاتف" />
          </label>
          <div className="drawer-actions">
            <button
              className="abtn primary"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  await updateMediaAlt(sel.id, alt);
                  setItems((x) => x.map((m) => (m.id === sel.id ? { ...m, alt } : m)));
                  setSel({ ...sel, alt });
                  setMsg('حُفظ');
                })
              }
            >
              حفظ
            </button>
            <button
              className="abtn danger"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  if (!confirm('حذف الملف نهائياً؟')) return;
                  let r = await deleteMedia(sel.id);
                  if (!r.ok && r.error.includes('مستخدم')) {
                    if (!confirm(r.error + '\n\nحذف رغم ذلك؟')) return;
                    r = await deleteMedia(sel.id, true);
                  }
                  if (r.ok) {
                    setItems((x) => x.filter((m) => m.id !== sel.id));
                    setSel(null);
                  } else setMsg(r.error);
                })
              }
            >
              حذف
            </button>
            {msg && <span className="muted">{msg}</span>}
          </div>
        </div>
      )}
    </div>
  );
}

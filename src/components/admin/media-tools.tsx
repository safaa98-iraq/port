'use client';
import { useRef, useState } from 'react';
import type { Media } from '@/lib/types';
import { bestVariant } from '@/lib/media-url';
import { useStore } from './store';

export function useMediaSrc() {
  const { rawUrl } = useStore();
  return (m: Pick<Media, 'kind' | 'path' | 'variants' | 'width' | 'height'>, size = 480) =>
    m.kind === 'video' ? rawUrl(m.path) : rawUrl(bestVariant(m, size)?.path || m.path);
}

export function Thumb({ m, size = 480 }: { m: Pick<Media, 'kind' | 'path' | 'variants' | 'alt' | 'width' | 'height'>; size?: number }) {
  const src = useMediaSrc()(m, size);
  if (m.kind === 'video') return <video src={src} muted playsInline preload="metadata" className="thumb" />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={m.alt} className="thumb" loading="lazy" />;
}

export function Uploader({
  onUploaded,
  accept = 'image/*,video/mp4,video/webm,video/quicktime',
  label = 'اسحبي الصور أو الفيديوهات هنا، أو اضغطي للاختيار',
  multiple = true,
}: {
  onUploaded: (items: Media[]) => void;
  accept?: string;
  label?: string;
  multiple?: boolean;
}) {
  const { upload } = useStore();
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState('');
  const [msg, setMsg] = useState('');
  const [working, setWorking] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function send(files: FileList | File[]) {
    const list = [...files];
    if (!list.length || working) return;
    setWorking(true);
    setMsg('');
    try {
      const r = await upload(list, setProgress);
      if (r.items.length) onUploaded(r.items);
      setMsg([r.items.length ? `تم رفع ${r.items.length} ملف` : '', ...r.rejected].filter(Boolean).join(' — '));
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'تعذر الرفع');
    } finally {
      setWorking(false);
      setProgress('');
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div
      className={`drop ${drag ? 'over' : ''} ${working ? 'working' : ''}`}
      onDragOver={(e) => (e.preventDefault(), setDrag(true))}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        send(e.dataTransfer.files);
      }}
      onClick={() => !working && input.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
    >
      <input ref={input} type="file" hidden multiple={multiple} accept={accept} onChange={(e) => e.target.files && send(e.target.files)} />
      <b>⇪</b>
      <span>{working ? progress || 'جارٍ الرفع…' : label}</span>
      <small>الصور تُصغَّر وتتحول إلى WebP تلقائياً · الفيديو MP4 أو WebM حتى 95 ميغابايت</small>
      {working && <div className="bar indeterminate"><i /></div>}
      {msg && <p className="drop-msg">{msg}</p>}
    </div>
  );
}

export function MediaPicker({
  open,
  onClose,
  onPick,
  kind,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (m: Media) => void;
  kind?: 'image' | 'video';
}) {
  const { data } = useStore();
  if (!open) return null;
  const items = data.media.filter((m) => !kind || m.kind === kind);
  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <b>اختاري من مكتبة الوسائط</b>
          <button className="abtn" onClick={onClose}>
            إغلاق
          </button>
        </div>
        <Uploader onUploaded={(n) => n.length === 1 && (onPick(n[0]), onClose())} accept={kind === 'image' ? 'image/*' : undefined} />
        <div className="pick-grid">
          {items.map((m) => (
            <button key={m.id} className="pick" onClick={() => (onPick(m), onClose())} title={m.alt || m.name}>
              <Thumb m={m} size={480} />
              {m.kind === 'video' && <span className="tag-v">فيديو</span>}
              {m.kind === 'image' && !m.alt && <span className="tag-alt">بلا نص بديل</span>}
            </button>
          ))}
          {!items.length && <p className="muted">المكتبة فارغة. ارفعي ملفاً أولاً.</p>}
        </div>
      </div>
    </div>
  );
}

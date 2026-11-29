'use client';
import { useEffect, useRef, useState } from 'react';
import { listMediaAction } from '@/app/admin/actions';
import { mediaUrl, bestVariant } from '@/lib/media-url';
import type { Media } from '@/lib/repo';

export function Thumb({ m, size = 480 }: { m: Pick<Media, 'kind' | 'path' | 'variants' | 'alt' | 'width' | 'height'>; size?: number }) {
  if (m.kind === 'video') return <video src={mediaUrl(m.path)} muted playsInline preload="metadata" className="thumb" />;
  const v = bestVariant(m, size);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={mediaUrl(v?.path || m.path)} alt={m.alt} className="thumb" loading="lazy" />;
}

export function Uploader({
  onUploaded,
  projectId,
  accept = 'image/*,video/mp4,video/webm,video/quicktime',
  label = 'اسحبي الصور أو الفيديوهات هنا، أو اضغطي للاختيار',
  multiple = true,
}: {
  onUploaded: (items: Media[]) => void;
  projectId?: number;
  accept?: string;
  label?: string;
  multiple?: boolean;
}) {
  const [drag, setDrag] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const input = useRef<HTMLInputElement>(null);

  function send(files: FileList | File[]) {
    const list = [...files];
    if (!list.length) return;
    const fd = new FormData();
    if (projectId) fd.append('projectId', String(projectId));
    list.forEach((f) => fd.append('file', f, f.name));
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/upload');
    xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      setProgress(null);
      try {
        const r = JSON.parse(xhr.responseText);
        if (xhr.status >= 400) return setMsg(r.error || 'تعذر الرفع');
        if (r.items?.length) onUploaded(r.items);
        setMsg(r.rejected?.length ? r.rejected.join(' — ') : `تم رفع ${r.items.length} ملف`);
      } catch {
        setMsg('تعذر الرفع');
      }
    };
    xhr.onerror = () => {
      setProgress(null);
      setMsg('انقطع الاتصال أثناء الرفع');
    };
    setMsg('');
    setProgress(0);
    xhr.send(fd);
  }

  return (
    <div
      className={`drop ${drag ? 'over' : ''}`}
      onDragOver={(e) => (e.preventDefault(), setDrag(true))}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        send(e.dataTransfer.files);
      }}
      onClick={() => input.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
    >
      <input ref={input} type="file" hidden multiple={multiple} accept={accept} onChange={(e) => e.target.files && send(e.target.files)} />
      <b>⇪</b>
      <span>{label}</span>
      <small>صور حتى 25 ميغابايت · فيديو MP4 أو WebM حتى 500 ميغابايت</small>
      {progress !== null && (
        <div className="bar">
          <i style={{ width: `${progress}%` }} />
          <span>{progress}%</span>
        </div>
      )}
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
  const [items, setItems] = useState<Media[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    listMediaAction(kind).then((r) => {
      setItems(r);
      setLoading(false);
    });
  }, [open, kind]);
  if (!open) return null;
  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <b>اختاري من مكتبة الوسائط</b>
          <button className="abtn" onClick={onClose}>
            إغلاق
          </button>
        </div>
        <Uploader
          onUploaded={(n) => setItems((x) => [...n.filter((m) => !kind || m.kind === kind), ...x])}
          accept={kind === 'image' ? 'image/*' : undefined}
        />
        {loading ? (
          <p className="muted">جارٍ التحميل…</p>
        ) : (
          <div className="pick-grid">
            {items.map((m) => (
              <button key={m.id} className="pick" onClick={() => (onPick(m), onClose())} title={m.alt || m.original_name}>
                <Thumb m={m} size={480} />
                {m.kind === 'video' && <span className="tag-v">فيديو</span>}
                {!m.alt && <span className="tag-alt">بلا نص بديل</span>}
              </button>
            ))}
            {!items.length && <p className="muted">المكتبة فارغة. ارفعي ملفاً أولاً.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

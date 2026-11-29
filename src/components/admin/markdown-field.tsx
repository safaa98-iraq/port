'use client';
import { useMemo, useRef, useState } from 'react';
import { Marked } from 'marked';
import { bestVariant } from '@/lib/media-url';
import { MediaPicker } from './media-tools';
import { useStore } from './store';

const TOOLS: { label: string; title: string; wrap?: [string, string]; line?: string }[] = [
  { label: 'ع٢', title: 'عنوان فرعي', line: '## ' },
  { label: 'ع٣', title: 'عنوان أصغر', line: '### ' },
  { label: 'B', title: 'غامق', wrap: ['**', '**'] },
  { label: 'I', title: 'مائل', wrap: ['*', '*'] },
  { label: '•', title: 'قائمة', line: '- ' },
  { label: '١.', title: 'قائمة مرقمة', line: '1. ' },
  { label: '❝', title: 'اقتباس', line: '> ' },
  { label: '🔗', title: 'رابط', wrap: ['[', '](https://)'] },
];

export function MarkdownField({ value, onChange, rows = 18 }: { value: string; onChange: (v: string) => void; rows?: number }) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [picker, setPicker] = useState(false);
  const { rawUrl } = useStore();

  const html = useMemo(() => {
    if (tab !== 'preview') return '';
    const m = new Marked({ gfm: true });
    m.use({
      renderer: {
        image({ href, text }) {
          const src = href.startsWith('/uploads/') ? rawUrl(href.slice(1)) : href;
          return /\.(mp4|webm|mov)$/i.test(href) ? `<video src="${src}" controls></video>` : `<img src="${src}" alt="${text}">`;
        },
      },
    });
    return (m.parse(value, { async: false }) as string).replace(/<script[\s\S]*?<\/script>/gi, '');
  }, [tab, value, rawUrl]);

  function insert(before: string, after = '', lineStart = false) {
    const el = ta.current;
    if (!el) return;
    const s = el.selectionStart,
      e = el.selectionEnd;
    let a = s;
    if (lineStart) a = value.lastIndexOf('\n', s - 1) + 1;
    const sel = value.slice(s, e);
    const next = lineStart ? value.slice(0, a) + before + value.slice(a) : value.slice(0, s) + before + sel + after + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = lineStart ? e + before.length : s + before.length + sel.length;
      el.setSelectionRange(pos, pos);
    });
  }

  return (
    <div className="md">
      <div className="md-bar">
        <div className="md-tabs">
          <button type="button" className={tab === 'write' ? 'on' : ''} onClick={() => setTab('write')}>
            كتابة
          </button>
          <button type="button" className={tab === 'preview' ? 'on' : ''} onClick={() => setTab('preview')}>
            معاينة
          </button>
        </div>
        {tab === 'write' && (
          <div className="md-tools">
            {TOOLS.map((t) => (
              <button key={t.title} type="button" title={t.title} onClick={() => (t.line ? insert(t.line, '', true) : insert(t.wrap![0], t.wrap![1]))}>
                {t.label}
              </button>
            ))}
            <button type="button" title="إدراج صورة أو فيديو" onClick={() => setPicker(true)}>
              ▣ وسائط
            </button>
          </div>
        )}
      </div>
      {tab === 'write' ? (
        <textarea ref={ta} className="md-ta" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} dir="auto" />
      ) : (
        <div className="prose md-prev" dangerouslySetInnerHTML={{ __html: html }} />
      )}
      <p className="md-help">
        <code>## عنوان</code> · <code>**غامق**</code> · <code>- قائمة</code> · <code>[نص](/رابط)</code>
      </p>
      <MediaPicker
        open={picker}
        onClose={() => setPicker(false)}
        onPick={(m) => {
          const p = m.kind === 'image' ? bestVariant(m, 1600)?.path || m.path : m.path;
          insert(`\n![${m.alt || ''}](/${p})\n`);
        }}
      />
    </div>
  );
}

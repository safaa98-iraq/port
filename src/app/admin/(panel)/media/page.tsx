import { listMedia } from '@/lib/repo';
import { MediaLibrary } from '@/components/admin/media-library';

export default function MediaPage() {
  return (
    <div>
      <div className="page-head"><h1>مكتبة الوسائط</h1></div>
      <p className="muted">كل الصور تتحول تلقائياً إلى WebP بعدة مقاسات حتى تُحمَّل بسرعة. اكتبي نصاً بديلاً لكل صورة.</p>
      <MediaLibrary initial={listMedia()} />
    </div>
  );
}

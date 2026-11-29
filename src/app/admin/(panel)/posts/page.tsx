import Link from 'next/link';
import { listPosts, splitTags } from '@/lib/repo';
import { analyzeSeo } from '@/lib/seo-check';
import { ScoreRing } from '@/components/admin/seo-panel';
import { formatDate, wordCount } from '@/lib/text';
import { createPost } from '../../actions';

export default function PostsAdmin() {
  const posts = listPosts();
  return (
    <div>
      <div className="page-head">
        <h1>المدونة</h1>
        <form action={createPost}><button className="abtn primary">+ مقال جديد</button></form>
      </div>
      <table className="tbl card">
        <thead><tr><th>العنوان</th><th>الوسوم</th><th>الحالة</th><th>التاريخ</th><th>الكلمات</th><th>السيو</th></tr></thead>
        <tbody>
          {posts.map((p) => {
            const future = p.status === 'published' && p.published_at && new Date(p.published_at.replace(' ', 'T') + 'Z') > new Date();
            return (
              <tr key={p.id}>
                <td><Link href={`/admin/posts/${p.id}`}><b>{p.title}</b></Link></td>
                <td>{splitTags(p.tags).join('، ')}</td>
                <td><span className={`badge ${future ? 'scheduled' : p.status}`}>{future ? 'مجدول' : p.status === 'published' ? 'منشور' : 'مسودة'}</span></td>
                <td>{formatDate(p.published_at) || '—'}</td>
                <td>{wordCount(p.body)}</td>
                <td>
                  <ScoreRing size={40} score={analyzeSeo({ type: 'post', title: p.title, slug: p.slug, seoTitle: p.seo_title, seoDescription: p.seo_description, excerpt: p.excerpt, body: p.body, focusKeyword: p.focus_keyword, hasCover: !!p.cover, coverAlt: p.cover?.alt || '' }).score} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!posts.length && <p className="muted">لا توجد مقالات بعد.</p>}
    </div>
  );
}

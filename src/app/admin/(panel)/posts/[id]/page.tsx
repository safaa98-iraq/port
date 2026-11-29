import { notFound } from 'next/navigation';
import { getPost, siteUrl } from '@/lib/repo';
import { PostEditor } from '@/components/admin/post-editor';

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const p = getPost(Number((await params).id));
  if (!p) notFound();
  return <PostEditor key={p.id} post={p} siteUrl={siteUrl()} />;
}

import { notFound } from 'next/navigation';
import { BlogList, blogMetadata } from '@/components/blog-list';
import { allTags } from '@/lib/content';

type Props = { params: Promise<{ tag: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  const t = allTags().map(([tag]) => ({ tag }));
  return t.length ? t : [{ tag: 'none' }];
}
export async function generateMetadata({ params }: Props) {
  return blogMetadata({ tag: decodeURIComponent((await params).tag) });
}
export default async function TagPage({ params }: Props) {
  const tag = decodeURIComponent((await params).tag);
  if (!allTags().some(([t]) => t === tag)) notFound();
  return <BlogList tag={tag} />;
}

import { notFound } from 'next/navigation';
import { BlogList, blogMetadata, PER_PAGE } from '@/components/blog-list';
import { listPosts } from '@/lib/content';

type Props = { params: Promise<{ n: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  const pages = Math.ceil(listPosts().length / PER_PAGE);
  const out = [];
  for (let i = 2; i <= pages; i++) out.push({ n: String(i) });
  return out.length ? out : [{ n: '2' }];
}
export async function generateMetadata({ params }: Props) {
  return blogMetadata({ page: Number((await params).n) });
}
export default async function BlogPaged({ params }: Props) {
  const n = Number((await params).n);
  if (!(n >= 2) || (n - 1) * PER_PAGE >= listPosts().length) notFound();
  return <BlogList page={n} />;
}

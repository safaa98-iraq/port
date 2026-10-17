import { notFound } from 'next/navigation';
import { projects, visibleProjects, projectStaticParams } from '@/data/projects';
import { ProjectDetail } from '@/components/projects';
import { pageMetadata } from '@/lib/metadata';
export const dynamicParams = false;
export function generateStaticParams() { return projectStaticParams(); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return pageMetadata('ar', projects.find(p => p.slug === slug));
}
export default async function ArabicProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const list = visibleProjects();
  const index = list.findIndex(p => p.slug === slug);
  if (index === -1) notFound();
  return <ProjectDetail language="ar" project={list[index]} next={list.length > 1 ? list[(index+1)%list.length] : undefined} />;
}

import { notFound } from 'next/navigation';
import { getProject, siteUrl } from '@/lib/repo';
import { ProjectEditor } from '@/components/admin/project-editor';

export default async function EditProject({ params }: { params: Promise<{ id: string }> }) {
  const p = getProject(Number((await params).id));
  if (!p) notFound();
  return <ProjectEditor key={p.id} project={p} siteUrl={siteUrl()} />;
}

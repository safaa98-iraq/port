import { Portfolio } from '@/components/portfolio';
import { visibleProjects, publishedCategories } from '@/data/projects';
import { pageMetadata } from '@/lib/metadata';
export const metadata = pageMetadata('ar');
export default function ArabicPage() {
  return <Portfolio language="ar" projects={visibleProjects()} categoryIds={publishedCategories()} />;
}

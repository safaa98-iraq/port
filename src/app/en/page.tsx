import { Portfolio } from '@/components/portfolio';
import { visibleProjects, publishedCategories } from '@/data/projects';
import { pageMetadata } from '@/lib/metadata';
export const metadata = pageMetadata('en');
export default function EnglishPage() {
  return <Portfolio language="en" projects={visibleProjects()} categoryIds={publishedCategories()} />;
}

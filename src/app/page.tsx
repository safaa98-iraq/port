import { Portfolio } from '@/components/portfolio';
import { visibleProjects, publishedCategories } from '@/data/projects';
import { profile } from '@/data/profile';
import { pageMetadata } from '@/lib/metadata';
export const metadata = pageMetadata(profile.defaultLanguage);
export default function Page() {
  return <Portfolio language={profile.defaultLanguage} projects={visibleProjects()} categoryIds={publishedCategories()} />;
}

import { BlogList, blogMetadata } from '@/components/blog-list';

export const generateMetadata = () => blogMetadata({});
export default function BlogPage() {
  return <BlogList />;
}

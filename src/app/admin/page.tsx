import AdminApp from '@/components/admin/app';
import { siteUrl } from '@/lib/content';

export default function AdminPage() {
  return <AdminApp siteUrl={siteUrl()} />;
}

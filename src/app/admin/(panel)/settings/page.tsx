import { getSettings } from '@/lib/repo';
import { SettingsForm } from '@/components/admin/settings-form';

export default function SettingsPage() {
  return (
    <div>
      <div className="page-head"><h1>الإعدادات</h1></div>
      <SettingsForm initial={getSettings()} />
    </div>
  );
}

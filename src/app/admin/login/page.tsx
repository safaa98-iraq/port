import { redirect } from 'next/navigation';
import { getAdmin, hasUsers } from '@/lib/auth';
import LoginForm from './form';

export default async function LoginPage() {
  if (await getAdmin()) redirect('/admin');
  const ready = hasUsers();
  return (
    <div className="login">
      <div className="login-card">
        <div className="login-logo">
          <span className="mark"><i /></span>
          <div>
            <b>المربع الأزرق</b>
            <small>لوحة التحكم</small>
          </div>
        </div>
        {ready ? (
          <LoginForm />
        ) : (
          <div className="notice">
            <b>لم يُنشأ حساب المدير بعد.</b>
            <p>
              أضيفي إلى ملف <code>.env</code> القيمتين <code>ADMIN_EMAIL</code> و<code>ADMIN_PASSWORD</code> (8 أحرف على الأقل)، ثم أعيدي تشغيل الموقع.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

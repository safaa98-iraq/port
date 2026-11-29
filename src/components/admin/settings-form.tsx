'use client';
import { useState, useTransition } from 'react';
import { saveSettings, changePassword } from '@/app/admin/actions';
import type { Settings } from '@/lib/repo';

const GROUPS: { title: string; fields: [keyof Settings, string, string?][] }[] = [
  {
    title: 'هوية الموقع',
    fields: [
      ['site_name', 'اسم الوكالة'],
      ['site_tagline', 'السطر التعريفي'],
      ['site_description', 'وصف الموقع (يظهر في نتائج البحث)', 'area'],
      ['founded', 'سنة البداية'],
      ['city', 'منطقة الخدمة'],
    ],
  },
  {
    title: 'التواصل',
    fields: [
      ['instagram', 'رابط إنستغرام', 'ltr'],
      ['whatsapp', 'واتساب (رقم دولي أو رابط)', 'ltr'],
      ['email', 'البريد الإلكتروني', 'ltr'],
      ['phone', 'الهاتف', 'ltr'],
      ['handle', 'المعرّف الظاهر في التذييل', 'ltr'],
    ],
  },
  {
    title: 'محركات البحث',
    fields: [
      ['site_url', 'نطاق الموقع (مثال https://bluesquare.iq)', 'ltr'],
      ['google_verification', 'رمز التحقق من Google Search Console', 'ltr'],
      ['bing_verification', 'رمز التحقق من Bing Webmaster', 'ltr'],
    ],
  },
];

export function SettingsForm({ initial }: { initial: Settings }) {
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState('');
  const [pw, setPw] = useState({ cur: '', next: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pending, start] = useTransition();
  return (
    <div className="settings">
      {GROUPS.map((g) => (
        <section className="card" key={g.title}>
          <h2>{g.title}</h2>
          <div className="form">
            {g.fields.map(([k, label, mode]) => (
              <label key={k}>
                {label}
                {mode === 'area' ? (
                  <textarea rows={3} value={s[k]} onChange={(e) => setS({ ...s, [k]: e.target.value })} />
                ) : (
                  <input value={s[k]} dir={mode === 'ltr' ? 'ltr' : undefined} onChange={(e) => setS({ ...s, [k]: e.target.value })} />
                )}
              </label>
            ))}
          </div>
        </section>
      ))}
      <div className="save-row">
        <button
          className="abtn primary"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await saveSettings(s);
              setMsg(r.ok ? 'حُفظت الإعدادات' : r.error);
            })
          }
        >
          حفظ الإعدادات
        </button>
        {msg && <span className="toast ok">{msg}</span>}
      </div>
      <section className="card">
        <h2>تغيير كلمة المرور</h2>
        <div className="form row2">
          <label>
            كلمة المرور الحالية
            <input type="password" dir="ltr" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} autoComplete="current-password" />
          </label>
          <label>
            الجديدة (10 أحرف على الأقل)
            <input type="password" dir="ltr" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} autoComplete="new-password" />
          </label>
        </div>
        <button
          className="abtn"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await changePassword(pw.cur, pw.next);
              setPwMsg(r.ok ? 'تم تغيير كلمة المرور' : r.error);
              if (r.ok) setPw({ cur: '', next: '' });
            })
          }
        >
          تغيير
        </button>
        {pwMsg && <p className="muted">{pwMsg}</p>}
      </section>
    </div>
  );
}

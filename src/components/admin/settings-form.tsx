'use client';
import { useState, useTransition } from 'react';
import type { Settings } from '@/lib/types';
import { useStore } from './store';
import { REPO } from './github';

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
      ['site_url', 'رابط الموقع الكامل (مثال https://bluesquare.iq)', 'ltr'],
      ['google_verification', 'رمز التحقق من Google Search Console', 'ltr'],
      ['bing_verification', 'رمز التحقق من Bing Webmaster', 'ltr'],
    ],
  },
];

export function SettingsForm() {
  const store = useStore();
  const [s, setS] = useState(store.data.settings);
  const [msg, setMsg] = useState('');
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
              try {
                await store.saveSettings(s);
                setMsg('حُفظت الإعدادات');
              } catch (e) {
                setMsg(e instanceof Error ? e.message : 'تعذر الحفظ');
              }
            })
          }
        >
          حفظ الإعدادات
        </button>
        {msg && <span className="toast ok">{msg}</span>}
      </div>
      <section className="card">
        <h2>الحساب</h2>
        <p className="muted">
          تدخلين برمز وصول من GitHub خاص بالمستودع <code>{REPO}</code>. الرمز محفوظ في هذا المتصفح فقط. إذا فقدتِ الجهاز، احذفي الرمز من إعدادات GitHub.
        </p>
        <button className="abtn danger" onClick={store.logout} style={{ marginTop: 12 }}>
          تسجيل الخروج من هذا المتصفح
        </button>
      </section>
    </div>
  );
}

'use client';
import { useActionState } from 'react';
import { login } from '../actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {} as { error?: string });
  return (
    <form action={action} className="form">
      <label>
        البريد الإلكتروني
        <input name="email" type="email" required autoComplete="username" dir="ltr" />
      </label>
      <label>
        كلمة المرور
        <input name="password" type="password" required autoComplete="current-password" dir="ltr" />
      </label>
      {state?.error && <p className="err" role="alert">{state.error}</p>}
      <button className="abtn primary" disabled={pending}>
        {pending ? 'جارٍ الدخول…' : 'دخول'}
      </button>
    </form>
  );
}

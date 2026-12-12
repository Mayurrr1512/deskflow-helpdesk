'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const DEMO = [
  { role: 'Admin', email: 'admin@deskflow.dev' },
  { role: 'Agent', email: 'alex@deskflow.dev' },
  { role: 'Requester', email: 'jordan@deskflow.dev' },
];
const DEMO_PASSWORD = 'demo1234';

export default function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(body) {
    setBusy(true);
    setError('');
    const res = await fetch(`/api/auth/${mode === 'login' ? 'login' : 'register'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? 'Could not sign in');
      setBusy(false);
      return;
    }
    router.push('/');
    router.refresh();
  }

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  return (
    <div>
      <h1 className="h1">{mode === 'login' ? 'Sign in' : 'Create an account'}</h1>
      <p className="mt-1 mb-7 text-soft">
        {mode === 'login' ? 'Use your work email to reach the help desk.' : 'New accounts can submit and follow tickets.'}
      </p>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit(form);
        }}
      >
        {mode === 'register' && (
          <>
            <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" className="field" value={form.name} onChange={onChange} required /></div>
            <div><label className="label" htmlFor="department">Department</label><input id="department" name="department" className="field" value={form.department} onChange={onChange} placeholder="Finance, Site operations..." /></div>
          </>
        )}
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" className="field" value={form.email} onChange={onChange} required /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="field" value={form.password} onChange={onChange} required /></div>
        {error && <p role="alert" className="rounded-[10px] border border-crit/40 bg-crit/10 px-3 py-2 text-sm text-crit">{error}</p>}
        <button className="btn btn-pri w-full" disabled={busy}>{busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
      </form>
      <button className="mt-4 text-sm text-soft underline-offset-4 hover:text-ink hover:underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
        {mode === 'login' ? 'No account? Create one' : 'Have an account? Sign in'}
      </button>

      {mode === 'login' && (
        <div className="mt-10 border-t border-line pt-6">
          <p className="label">Try a demo account</p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO.map((d) => (
              <button key={d.role} className="btn px-2" disabled={busy} onClick={() => submit({ email: d.email, password: DEMO_PASSWORD })}>
                {d.role}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-soft">Demo password for every account: {DEMO_PASSWORD}</p>
        </div>
      )}
    </div>
  );
}

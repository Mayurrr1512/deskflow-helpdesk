'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORIES, PRIORITIES } from '@/lib/constants';

export default function NewTicketForm() {
  const router = useRouter();
  const [form, setForm] = useState({ title: '', description: '', category: 'Software', priority: 'Medium' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? 'Could not create the ticket');
      setBusy(false);
      return;
    }
    router.push(`/tickets/${data.ticket.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-5 p-6">
      <div>
        <label className="label" htmlFor="title">Summary</label>
        <input id="title" name="title" className="field" maxLength={140} placeholder="e.g. Outlook keeps asking for my password" value={form.title} onChange={onChange} required />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="category">Category</label>
          <select id="category" name="category" className="field" value={form.category} onChange={onChange}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="priority">Priority</label>
          <select id="priority" name="priority" className="field" value={form.priority} onChange={onChange}>
            {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="description">Details</label>
        <textarea id="description" name="description" rows={7} className="field py-2" placeholder="What happened, when it started, what you've tried, and any error message." value={form.description} onChange={onChange} required />
      </div>
      {error && <p role="alert" className="rounded-[10px] border border-crit/40 bg-crit/10 px-3 py-2 text-sm text-crit">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className="btn" onClick={() => router.back()}>Cancel</button>
        <button className="btn btn-pri" disabled={busy}>{busy ? 'Submitting...' : 'Submit ticket'}</button>
      </div>
    </form>
  );
}

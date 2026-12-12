'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORIES, PRIORITIES, STATUSES } from '@/lib/constants';

export default function TicketActions({ ticket, staff, agents }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function patch(body) {
    setBusy(true);
    setError('');
    const res = await fetch(`/api/tickets/${ticket.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error ?? 'Update failed');
    setBusy(false);
    router.refresh();
  }

  if (!staff) {
    const done = ['Resolved', 'Closed'].includes(ticket.status);
    if (!done) return null;
    return (
      <section className="card p-5">
        <h2 className="mb-1 font-bold">{ticket.status === 'Resolved' ? 'Is it fixed?' : 'Ticket closed'}</h2>
        <p className="mb-4 text-sm text-soft">
          {ticket.status === 'Resolved' ? 'Confirm the fix to close the ticket, or reopen it if the issue is back.' : 'Reopen it if the problem comes back.'}
        </p>
        <div className="flex gap-2">
          {ticket.status === 'Resolved' && <button className="btn btn-pri flex-1" disabled={busy} onClick={() => patch({ status: 'Closed' })}>Yes, close it</button>}
          <button className="btn flex-1" disabled={busy} onClick={() => patch({ status: 'In Progress' })}>Reopen</button>
        </div>
        {error && <p className="mt-3 text-sm text-crit">{error}</p>}
      </section>
    );
  }

  const field = (label, key, value, options) => (
    <div>
      <label className="label" htmlFor={key}>{label}</label>
      <select id={key} className="field" disabled={busy} value={value ?? ''} onChange={(e) => patch({ [key]: e.target.value })}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </div>
  );

  return (
    <section className={`card space-y-4 p-5 ${busy ? 'opacity-70' : ''}`}>
      <h2 className="font-bold">Manage ticket</h2>
      {field('Status', 'status', ticket.status, STATUSES.map((s) => [s, s]))}
      {field('Priority', 'priority', ticket.priority, PRIORITIES.map((p) => [p, p]))}
      {field('Assignee', 'assignee', ticket.assignee?.id, [['', 'Unassigned'], ...agents.map((a) => [a.id, a.name])])}
      {field('Category', 'category', ticket.category, CATEGORIES.map((c) => [c, c]))}
      <div className="flex gap-2 pt-1">
        {ticket.status !== 'Resolved' && ticket.status !== 'Closed' ? (
          <button className="btn btn-pri flex-1" disabled={busy} onClick={() => patch({ status: 'Resolved' })}>Resolve</button>
        ) : (
          <button className="btn flex-1" disabled={busy} onClick={() => patch({ status: 'In Progress' })}>Reopen</button>
        )}
      </div>
      {error && <p className="text-sm text-crit">{error}</p>}
    </section>
  );
}

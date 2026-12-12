'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CommentBox({ ticketId, staff }) {
  const router = useRouter();
  const [body, setBody] = useState('');
  const [internal, setInternal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    setError('');
    const res = await fetch(`/api/tickets/${ticketId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body, internal }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setError(data.error ?? 'Could not post');
    setBody('');
    setInternal(false);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className={`card p-4 ${internal ? 'border-dashed border-high/40' : ''}`}>
      <label htmlFor="reply" className="sr-only">Reply</label>
      <textarea id="reply" rows={4} className="field py-2" placeholder={internal ? 'Internal note, only IT can see this' : 'Write a reply'} value={body} onChange={(e) => setBody(e.target.value)} />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        {staff ? (
          <label className="flex cursor-pointer items-center gap-2 text-sm text-soft">
            <input type="checkbox" className="size-4 accent-[#fbbf24]" checked={internal} onChange={(e) => setInternal(e.target.checked)} />
            Internal note
          </label>
        ) : <span />}
        <button className="btn btn-pri" disabled={busy || !body.trim()}>{busy ? 'Posting...' : internal ? 'Add note' : 'Send reply'}</button>
      </div>
      {error && <p className="mt-2 text-sm text-crit">{error}</p>}
    </form>
  );
}

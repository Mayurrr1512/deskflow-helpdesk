'use client';
import { useState } from 'react';
import { ROLES } from '@/lib/constants';
import { Avatar } from './Badges';

export default function UsersTable({ users: initial, me }) {
  const [users, setUsers] = useState(initial);
  const [msg, setMsg] = useState('');

  async function setRole(id, role) {
    setMsg('');
    const res = await fetch(`/api/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setMsg(data.error ?? 'Could not change role');
    setUsers((list) => list.map((u) => (u.id === id ? { ...u, role } : u)));
    setMsg(`${data.user.name} is now ${role === 'admin' ? 'an' : 'a'} ${role}.`);
  }

  return (
    <div className="card overflow-hidden">
      {msg && <p role="status" className="border-b border-line bg-alt px-4 py-2 text-sm">{msg}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line bg-alt text-xs text-soft">
            <tr><th className="px-4 py-3">Person</th><th className="px-4 py-3">Department</th><th className="px-4 py-3">Tickets logged</th><th className="px-4 py-3">Role</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3"><span className="flex items-center gap-3"><Avatar name={u.name} /><span><b className="block">{u.name}</b><span className="text-soft">{u.email}</span></span></span></td>
                <td className="px-4 py-3">{u.department || <span className="text-soft">None</span>}</td>
                <td className="px-4 py-3">{u.tickets}</td>
                <td className="px-4 py-3">
                  <select aria-label={`Role for ${u.name}`} className="field w-36" value={u.role} disabled={u.id === me} onChange={(e) => setRole(u.id, e.target.value)}>
                    {ROLES.map((r) => <option key={r} value={r}>{r[0].toUpperCase() + r.slice(1)}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

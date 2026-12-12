'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { CATEGORIES, PRIORITIES, STATUSES } from '@/lib/constants';

export default function TicketFilters({ staff, agents }) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.get('q') ?? '');

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    start(() => router.replace(`${path}?${next}`, { scroll: false }));
  }

  // Debounced search box
  useEffect(() => {
    if (q === (params.get('q') ?? '')) return;
    const t = setTimeout(() => update('q', q), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const select = (key, label, options, fallback = '') => (
    <label className="min-w-0">
      <span className="sr-only">{label}</span>
      <select className="field" value={params.get(key) ?? fallback} onChange={(e) => update(key, e.target.value)}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );

  return (
    <div className={`mb-5 grid gap-2 sm:grid-cols-2 ${staff ? 'lg:grid-cols-[minmax(0,2fr)_repeat(5,minmax(0,1fr))]' : 'lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]'} ${pending ? 'opacity-70' : ''}`}>
      <input className="field" type="search" placeholder="Search number, title or description" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search tickets" />
      {select('status', 'Status', [['open', 'All open'], ['all', 'Any status'], ...STATUSES.map((s) => [s, s])], 'open')}
      {select('priority', 'Priority', [['', 'Any priority'], ...PRIORITIES.map((p) => [p, p])])}
      {staff && select('category', 'Category', [['', 'Any category'], ...CATEGORIES.map((c) => [c, c])])}
      {staff && select('assignee', 'Assignee', [['', 'Anyone'], ['me', 'Assigned to me'], ['none', 'Unassigned'], ...agents.map((a) => [a.id, a.name])])}
      {select('sort', 'Sort', [['', 'Newest first'], ['oldest', 'Oldest first'], ['due', 'SLA due soonest']])}
    </div>
  );
}

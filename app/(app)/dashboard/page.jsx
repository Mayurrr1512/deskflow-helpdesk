import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { isStaff } from '@/lib/constants';
import { getStats } from '@/lib/stats';
import { listTickets } from '@/lib/tickets';
import DashboardCharts from '@/components/DashboardCharts';
import { PriorityBadge, SlaBadge } from '@/components/Badges';

export const metadata = { title: 'SLA dashboard' };

export default async function DashboardPage() {
  const user = await getSession();
  if (!isStaff(user)) redirect('/tickets');
  const [stats, urgent] = await Promise.all([getStats(), listTickets(user, { status: 'open', sort: 'due', limit: 6 })]);
  const t = stats.totals;

  const tiles = [
    { label: 'Open tickets', value: t.open, sub: `${t.unassigned} unassigned`, href: '/tickets' },
    { label: 'SLA breached', value: t.breached, sub: `${t.atRisk} at risk`, tone: t.breached ? 'text-crit' : '', href: '/tickets?sort=due' },
    { label: 'Resolution SLA met', value: `${t.slaCompliance}%`, sub: `${t.resolved30} resolved in 30 days` },
    { label: 'First response SLA met', value: `${t.responseCompliance}%`, sub: `Avg resolve time ${t.avgResolveHours}h` },
  ];

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h1">SLA dashboard</h1>
          <p className="text-soft">Live view of the queue and service levels, {new Date().toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' })}.</p>
        </div>
        <Link href="/tickets?assignee=me" className="btn">My assigned tickets</Link>
      </header>

      <section className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {tiles.map((s) => {
          const body = (
            <>
              <p className="text-sm font-semibold text-soft">{s.label}</p>
              <p className={`mt-1 font-display text-4xl sm:text-5xl leading-none ${s.tone ?? ''}`}>{s.value}</p>
              <p className="mt-2 text-sm text-soft">{s.sub}</p>
            </>
          );
          return s.href ? (
            <Link key={s.label} href={s.href} className="card p-5 transition hover:border-soft">{body}</Link>
          ) : (
            <div key={s.label} className="card p-5">{body}</div>
          );
        })}
      </section>

      <DashboardCharts stats={stats} />

      <section className="card mt-6 p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Due next</h2>
          <Link href="/tickets?sort=due" className="text-sm text-soft hover:text-ink">See all</Link>
        </div>
        <ul className="divide-y divide-line">
          {urgent.map((tk) => (
            <li key={tk.id}>
              <Link href={`/tickets/${tk.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:bg-alt">
                <span className="w-24 text-xs font-semibold text-soft">{tk.number}</span>
                <span className="min-w-0 flex-1 truncate font-semibold">{tk.title}</span>
                <PriorityBadge priority={tk.priority} />
                <span className="w-44 text-right"><SlaBadge ticket={tk} showTime /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

import Link from 'next/link';
import { PriorityBadge, SlaBadge, StatusBadge, Avatar } from './Badges';
import { ago } from '@/lib/format';

export default function TicketTable({ tickets, staff }) {
  if (!tickets.length) {
    return (
      <div className="card grid place-items-center px-6 py-16 text-center">
        <p className="text-lg font-semibold">No tickets here</p>
        <p className="text-soft">Try different filters, or log a new issue.</p>
      </div>
    );
  }
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line bg-alt text-xs text-soft">
            <tr>
              <th className="px-3 py-3 font-semibold">Ticket</th>
              <th className="px-3 py-3 font-semibold">Priority</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">SLA</th>
              {staff && <th className="px-3 py-3 font-semibold">Requester</th>}
              <th className="px-3 py-3 font-semibold">Assignee</th>
              <th className="px-3 py-3 text-right font-semibold">Updated</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id} className="group border-b border-line last:border-0 hover:bg-alt">
                <td className="max-w-[300px] px-3 py-3">
                  <Link href={`/tickets/${t.id}`} className="block">
                    <span className="text-xs font-semibold text-soft">{t.number} · {t.category}</span>
                    <span className="block truncate font-semibold group-hover:underline">{t.title}</span>
                  </Link>
                </td>
                <td className="px-3 py-3"><PriorityBadge priority={t.priority} /></td>
                <td className="px-3 py-3"><StatusBadge status={t.status} /></td>
                <td className="px-3 py-3"><SlaBadge ticket={t} showTime /></td>
                {staff && <td className="px-3 py-3 whitespace-nowrap">{t.requester?.name}</td>}
                <td className="px-3 py-3 whitespace-nowrap">
                  {t.assignee ? (
                    <span className="flex items-center gap-2"><Avatar name={t.assignee.name} size={24} />{t.assignee.name}</span>
                  ) : <span className="text-soft">Unassigned</span>}
                </td>
                <td className="px-3 py-3 text-right whitespace-nowrap text-soft">{ago(t.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

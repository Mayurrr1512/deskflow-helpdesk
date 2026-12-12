import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getTicket, listAgents, HttpError } from '@/lib/tickets';
import { isStaff } from '@/lib/constants';
import { PriorityBadge, SlaBadge, StatusBadge, Avatar } from '@/components/Badges';
import TicketActions from '@/components/TicketActions';
import CommentBox from '@/components/CommentBox';
import { ago, stamp } from '@/lib/format';
import { timeLeft } from '@/lib/sla';

export const metadata = { title: 'Ticket' };

const FIELD = { status: 'status', priority: 'priority', assignee: 'assignee', category: 'category' };

export default async function TicketPage({ params }) {
  const { id } = await params;
  const user = await getSession();
  const staff = isStaff(user);
  let ticket;
  try {
    ticket = await getTicket(user, id);
  } catch (err) {
    if (err instanceof HttpError && err.status === 404) notFound();
    throw err;
  }
  const agents = staff ? await listAgents() : [];

  // One timeline: messages and field changes, oldest first
  const timeline = [
    ...ticket.comments.map((c) => ({ kind: 'comment', at: c.createdAt, ...c })),
    ...ticket.history.filter((h) => h.field !== 'created').map((h) => ({ kind: 'change', ...h })),
  ].sort((a, b) => new Date(a.at) - new Date(b.at));

  return (
    <>
      <Link href="/tickets" className="mb-5 inline-block text-sm text-soft hover:text-ink">← Back to tickets</Link>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <header className="mb-6">
            <p className="mb-2 text-sm font-semibold text-soft">{ticket.number} · {ticket.category}</p>
            <h1 className="h1">{ticket.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <SlaBadge ticket={ticket} showTime />
            </div>
          </header>

          <article className="card mb-6 p-5">
            <div className="mb-3 flex items-center gap-3">
              <Avatar name={ticket.requester?.name} />
              <p className="text-sm"><b>{ticket.requester?.name}</b> <span className="text-soft">opened this {ago(ticket.createdAt)}</span></p>
            </div>
            <p className="whitespace-pre-wrap">{ticket.description}</p>
          </article>

          <h2 className="mb-3 font-bold">Activity</h2>
          <ol className="mb-6 space-y-3">
            {timeline.length === 0 && <li className="text-sm text-soft">No replies yet.</li>}
            {timeline.map((e, i) =>
              e.kind === 'comment' ? (
                <li key={e.id} className={`card p-4 ${e.internal ? 'border-dashed border-high/40 bg-high/5' : ''}`}>
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
                    <Avatar name={e.author?.name} size={24} />
                    <b>{e.author?.name}</b>
                    {e.author?.role !== 'requester' && <span className="chip">IT</span>}
                    {e.internal && <span className="chip border-high/40 text-high">Internal note</span>}
                    <span className="ml-auto text-xs text-soft">{stamp(e.at)}</span>
                  </div>
                  <p className="text-[15px] whitespace-pre-wrap">{e.body}</p>
                </li>
              ) : (
                <li key={`h${i}`} className="flex items-center gap-2 pl-4 text-sm text-soft">
                  <span className="size-1.5 rounded-full bg-soft" />
                  <span><b className="text-ink">{e.actor?.name ?? 'System'}</b> changed {FIELD[e.field] ?? e.field}{e.from ? <> from <b className="text-ink">{e.from}</b></> : null} to <b className="text-ink">{e.to || 'none'}</b></span>
                  <span className="ml-auto text-xs whitespace-nowrap">{stamp(e.at)}</span>
                </li>
              )
            )}
          </ol>
          {ticket.status !== 'Closed' && <CommentBox ticketId={ticket.id} staff={staff} />}
        </div>

        <aside className="space-y-4">
          <TicketActions ticket={ticket} staff={staff} agents={agents} />
          <section className="card p-5 text-sm">
            <h2 className="mb-3 font-bold">Service levels</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-soft">First response</dt>
                <dd className="font-semibold">
                  {ticket.firstResponseAt
                    ? `${new Date(ticket.firstResponseAt) <= new Date(ticket.responseDueAt) ? 'Met' : 'Late'} · ${stamp(ticket.firstResponseAt)}`
                    : `Due ${stamp(ticket.responseDueAt)} (${timeLeft(ticket.responseDueAt)})`}
                </dd>
              </div>
              <div>
                <dt className="text-soft">Resolution</dt>
                <dd className="font-semibold">
                  {ticket.resolvedAt
                    ? `${new Date(ticket.resolvedAt) <= new Date(ticket.resolveDueAt) ? 'Met' : 'Late'} · ${stamp(ticket.resolvedAt)}`
                    : `Due ${stamp(ticket.resolveDueAt)} (${timeLeft(ticket.resolveDueAt)})`}
                </dd>
              </div>
              <div><dt className="text-soft">Requester</dt><dd className="font-semibold">{ticket.requester?.name}<span className="block font-normal text-soft">{ticket.requester?.department || ticket.requester?.email}</span></dd></div>
              <div><dt className="text-soft">Opened</dt><dd className="font-semibold">{stamp(ticket.createdAt)}</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </>
  );
}

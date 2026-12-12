import Link from 'next/link';
import { Suspense } from 'react';
import { getSession } from '@/lib/auth';
import { listAgents, listTickets } from '@/lib/tickets';
import { isStaff } from '@/lib/constants';
import TicketFilters from '@/components/TicketFilters';
import TicketTable from '@/components/TicketTable';

export const metadata = { title: 'Tickets' };

export default async function TicketsPage({ searchParams }) {
  const user = await getSession();
  const params = await searchParams;
  const staff = isStaff(user);
  const filters = { status: 'open', ...params };
  const [tickets, agents] = await Promise.all([listTickets(user, filters), staff ? listAgents() : []]);

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h1">{staff ? 'Ticket queue' : 'My tickets'}</h1>
          <p className="text-soft">{tickets.length} ticket{tickets.length === 1 ? '' : 's'} match these filters.</p>
        </div>
        <Link href="/tickets/new" className="btn btn-pri">New ticket</Link>
      </header>
      <Suspense><TicketFilters staff={staff} agents={agents} /></Suspense>
      <TicketTable tickets={tickets} staff={staff} />
    </>
  );
}

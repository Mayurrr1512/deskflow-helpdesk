import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handle, readJson } from '@/lib/api';
import { createTicket, listTickets } from '@/lib/tickets';

// GET /api/tickets?status=open&priority=High&assignee=me&q=vpn&sort=due
export const GET = handle(async (req) => {
  const { user, error } = await requireUser();
  if (error) return error;
  const filters = Object.fromEntries(new URL(req.url).searchParams);
  return NextResponse.json({ tickets: await listTickets(user, filters) });
});

export const POST = handle(async (req) => {
  const { user, error } = await requireUser();
  if (error) return error;
  const ticket = await createTicket(user, await readJson(req));
  return NextResponse.json({ ticket }, { status: 201 });
});

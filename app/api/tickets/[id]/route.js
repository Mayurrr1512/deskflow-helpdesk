import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handle, readJson } from '@/lib/api';
import { getTicket, updateTicket } from '@/lib/tickets';

export const GET = handle(async (req, { params }) => {
  const { user, error } = await requireUser();
  if (error) return error;
  const { id } = await params;
  return NextResponse.json({ ticket: await getTicket(user, id) });
});

// Agents: { status, priority, category, assignee }. Requesters: { status: 'Closed' | 'In Progress' } on resolved tickets.
export const PATCH = handle(async (req, { params }) => {
  const { user, error } = await requireUser();
  if (error) return error;
  const { id } = await params;
  return NextResponse.json({ ticket: await updateTicket(user, id, await readJson(req)) });
});

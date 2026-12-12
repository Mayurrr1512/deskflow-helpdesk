import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handle } from '@/lib/api';
import { listAgents, listUsers } from '@/lib/tickets';

// GET /api/users?role=agent lists agents (for assignment); admins get everyone.
export const GET = handle(async (req) => {
  const role = new URL(req.url).searchParams.get('role');
  const { user, error } = await requireUser({ staff: true });
  if (error) return error;
  if (role === 'agent') return NextResponse.json({ users: await listAgents() });
  if (user.role !== 'admin') return NextResponse.json({ error: 'Admins only' }, { status: 403 });
  return NextResponse.json({ users: await listUsers() });
});

import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handle, readJson } from '@/lib/api';
import { addComment } from '@/lib/tickets';

export const POST = handle(async (req, { params }) => {
  const { user, error } = await requireUser();
  if (error) return error;
  const { id } = await params;
  return NextResponse.json({ ticket: await addComment(user, id, await readJson(req)) }, { status: 201 });
});

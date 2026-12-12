import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handle } from '@/lib/api';
import { getStats } from '@/lib/stats';

export const GET = handle(async () => {
  const { error } = await requireUser({ staff: true });
  if (error) return error;
  return NextResponse.json(await getStats());
});

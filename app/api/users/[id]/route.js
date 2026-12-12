import mongoose from 'mongoose';
import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { handle, readJson } from '@/lib/api';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { ROLES } from '@/lib/constants';
import { HttpError } from '@/lib/tickets';

// Admins change a user's role.
export const PATCH = handle(async (req, { params }) => {
  const { user, error } = await requireUser({ admin: true });
  if (error) return error;
  const { id } = await params;
  const { role } = await readJson(req);
  if (!ROLES.includes(role)) throw new HttpError(400, 'Unknown role');
  if (id === user.id) throw new HttpError(400, "You can't change your own role");
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'User not found');
  await connectDB();
  const updated = await User.findByIdAndUpdate(id, { role }, { new: true }).lean();
  if (!updated) throw new HttpError(404, 'User not found');
  return NextResponse.json({ user: { id, name: updated.name, role: updated.role } });
});

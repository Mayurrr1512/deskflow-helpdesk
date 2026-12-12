import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { createSession } from '@/lib/auth';
import { handle, readJson } from '@/lib/api';
import { HttpError } from '@/lib/tickets';

// Self sign-up always creates a requester. Admins promote agents from the Users page.
export const POST = handle(async (req) => {
  const { name, email, password, department } = await readJson(req);
  if (!name?.trim()) throw new HttpError(400, 'Enter your name');
  if (!/^\S+@\S+\.\S+$/.test(email ?? '')) throw new HttpError(400, 'Enter a valid email');
  if (String(password ?? '').length < 8) throw new HttpError(400, 'Use a password of at least 8 characters');
  await connectDB();
  if (await User.exists({ email: email.toLowerCase().trim() })) throw new HttpError(409, 'That email already has an account');
  const user = await User.create({
    name: name.trim(),
    email,
    department: department?.trim() ?? '',
    passwordHash: await bcrypt.hash(password, 10),
    role: 'requester',
  });
  await createSession(user);
  return NextResponse.json({ user: { id: String(user._id), name: user.name, role: user.role } }, { status: 201 });
});

import bcrypt from 'bcryptjs';
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { User } from '@/lib/models';
import { createSession } from '@/lib/auth';
import { handle, readJson } from '@/lib/api';
import { HttpError } from '@/lib/tickets';

export const POST = handle(async (req) => {
  const { email, password } = await readJson(req);
  if (!email || !password) throw new HttpError(400, 'Enter your email and password');
  await connectDB();
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) {
    throw new HttpError(401, 'Email or password is incorrect');
  }
  await createSession(user);
  return NextResponse.json({ user: { id: String(user._id), name: user.name, role: user.role } });
});

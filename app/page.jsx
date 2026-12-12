import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { isStaff } from '@/lib/constants';

export default async function Home() {
  const user = await getSession();
  redirect(!user ? '/login' : isStaff(user) ? '/dashboard' : '/tickets');
}

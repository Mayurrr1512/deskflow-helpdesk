import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { listUsers } from '@/lib/tickets';
import UsersTable from '@/components/UsersTable';

export const metadata = { title: 'Users' };

export default async function UsersPage() {
  const user = await getSession();
  if (user.role !== 'admin') redirect('/');
  const users = await listUsers();
  return (
    <>
      <h1 className="h1">Users and roles</h1>
      <p className="mb-6 text-soft">Requesters log tickets. Agents work the queue. Admins also manage roles. Role changes apply at the person's next sign-in.</p>
      <UsersTable users={users} me={user.id} />
    </>
  );
}

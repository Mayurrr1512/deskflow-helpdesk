import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';

export default async function AppLayout({ children }) {
  const user = await getSession();
  if (!user) redirect('/login');
  return (
    <div className="md:grid md:min-h-dvh md:grid-cols-[240px_minmax(0,1fr)] md:items-start md:bg-[linear-gradient(to_right,#0c0c0c_239px,#1f1f1f_239px,#1f1f1f_240px,transparent_240px)]">
      <Sidebar user={user} />
      <main className="px-[max(4vw,16px)] py-8 md:py-10">
        <div className="mx-auto max-w-[1200px]">{children}</div>
      </main>
    </div>
  );
}

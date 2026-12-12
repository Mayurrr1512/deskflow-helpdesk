import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import LoginForm from '@/components/LoginForm';
import Logo from '@/components/Logo';

export const metadata = { title: 'Sign in' };

export default async function LoginPage() {
  if (await getSession()) redirect('/');
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="relative hidden overflow-hidden border-r border-line bg-alt p-12 lg:flex lg:flex-col">
        <Logo />
        <div className="my-auto">
          <p className="font-display text-[clamp(64px,7vw,110px)] leading-[0.92] uppercase">
            Every ticket.<br /><span className="text-soft">On time.</span>
          </p>
          <p className="mt-6 max-w-md text-soft">
            Log IT issues, route them to the right agent, and track every SLA from first response to resolution.
          </p>
        </div>
        <ul className="grid grid-cols-3 gap-4 text-sm">
          {[['4h', 'Critical fix target'], ['RBAC', 'Requester, agent, admin'], ['Live', 'SLA dashboard']].map(([a, b]) => (
            <li key={a} className="border-t border-line pt-3"><b className="block text-xl">{a}</b><span className="text-soft">{b}</span></li>
          ))}
        </ul>
      </section>
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <Logo className="mb-8 block lg:hidden" />
          <LoginForm />
        </div>
      </section>
    </main>
  );
}

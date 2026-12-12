'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Logo from './Logo';
import { Avatar } from './Badges';

const ICONS = {
  dashboard: 'M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z',
  tickets: 'M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V6Z',
  new: 'M12 5v14M5 12h14',
  users: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm13 9v-1a4 4 0 0 0-3-3.87M16 4.13a4 4 0 0 1 0 7.75',
};

export default function Sidebar({ user }) {
  const path = usePathname();
  const router = useRouter();
  const staff = user.role !== 'requester';
  const links = [
    staff && { href: '/dashboard', label: 'SLA dashboard', icon: 'dashboard' },
    { href: '/tickets', label: staff ? 'Ticket queue' : 'My tickets', icon: 'tickets' },
    { href: '/tickets/new', label: 'New ticket', icon: 'new' },
    user.role === 'admin' && { href: '/users', label: 'Users', icon: 'users' },
  ].filter(Boolean);

  const active = (href) => (href === '/tickets' ? path === '/tickets' || /^\/tickets\/(?!new)/.test(path) : path.startsWith(href));

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <aside className="sticky top-0 z-10 flex flex-col border-b border-line bg-alt md:h-dvh md:border-r md:border-b-0">
      <div className="flex items-center justify-between px-5 py-4 md:py-6">
        <Link href="/"><Logo /></Link>
        <span className="chip md:hidden">{user.role}</span>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`flex min-h-10 shrink-0 items-center gap-3 rounded-[10px] px-3 text-sm font-semibold transition ${
              active(l.href) ? 'bg-ink text-on' : 'text-soft hover:bg-card hover:text-ink'
            }`}
          >
            <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={ICONS[l.icon]} />
            </svg>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="mt-auto hidden border-t border-line p-4 md:block">
        <div className="mb-3 flex items-center gap-3">
          <Avatar name={user.name} size={36} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-xs text-soft capitalize">{user.role}</p>
          </div>
        </div>
        <button onClick={logout} className="btn w-full">Sign out</button>
      </div>
      <button onClick={logout} className="mx-3 mb-3 self-start text-xs font-semibold text-soft underline md:hidden">Sign out</button>
    </aside>
  );
}

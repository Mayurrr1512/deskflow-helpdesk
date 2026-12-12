import NewTicketForm from '@/components/NewTicketForm';
import { SLA } from '@/lib/constants';

export const metadata = { title: 'New ticket' };

export default function NewTicketPage() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <h1 className="h1">Log a new ticket</h1>
        <p className="mb-7 text-soft">Tell us what's wrong. An agent picks it up based on priority.</p>
        <NewTicketForm />
      </div>
      <aside className="card h-fit p-5">
        <h2 className="mb-1 font-bold">How fast we respond</h2>
        <p className="mb-4 text-sm text-soft">Service level targets by priority.</p>
        <table className="w-full text-sm">
          <thead className="text-xs text-soft"><tr><th className="pb-2 text-left font-semibold">Priority</th><th className="pb-2 text-right font-semibold">Response</th><th className="pb-2 text-right font-semibold">Resolve</th></tr></thead>
          <tbody>
            {Object.entries(SLA).map(([p, t]) => (
              <tr key={p} className="border-t border-line"><td className="py-2 font-semibold">{p}</td><td className="py-2 text-right">{t.response}h</td><td className="py-2 text-right">{t.resolve < 48 ? `${t.resolve}h` : `${t.resolve / 24} days`}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs text-soft">Critical means many people or a whole site can't work. Use High when one person is fully blocked.</p>
      </aside>
    </div>
  );
}

import { SLA, OPEN_STATUSES } from './constants';

const HOUR = 3600_000;

export function dueDates(priority, from = new Date()) {
  const t = SLA[priority] ?? SLA.Medium;
  return {
    responseDueAt: new Date(from.getTime() + t.response * HOUR),
    resolveDueAt: new Date(from.getTime() + t.resolve * HOUR),
  };
}

// Returns 'breached' | 'at-risk' | 'on-track' | 'met' for a ticket's resolution SLA.
export function slaState(ticket, now = new Date()) {
  const due = new Date(ticket.resolveDueAt).getTime();
  const created = new Date(ticket.createdAt).getTime();
  if (!OPEN_STATUSES.includes(ticket.status)) {
    const done = new Date(ticket.resolvedAt ?? ticket.updatedAt).getTime();
    return done <= due ? 'met' : 'breached';
  }
  if (now.getTime() > due) return 'breached';
  const used = (now.getTime() - created) / (due - created);
  return used >= 0.75 ? 'at-risk' : 'on-track';
}

export function timeLeft(date, now = new Date()) {
  const ms = new Date(date).getTime() - now.getTime();
  const abs = Math.abs(ms);
  const h = Math.floor(abs / HOUR);
  const m = Math.floor((abs % HOUR) / 60000);
  const d = Math.floor(h / 24);
  const text = d >= 1 ? `${d}d ${h % 24}h` : h >= 1 ? `${h}h ${m}m` : `${m}m`;
  return ms >= 0 ? `${text} left` : `${text} overdue`;
}

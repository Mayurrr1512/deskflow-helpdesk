import { slaState, timeLeft } from '@/lib/sla';

const PRIORITY = {
  Critical: 'bg-crit',
  High: 'bg-high',
  Medium: 'bg-med',
  Low: 'bg-soft',
};

const STATUS = {
  New: 'border-ink/60 text-ink',
  'In Progress': 'border-med/50 text-med',
  'On Hold': 'border-high/50 text-high',
  Resolved: 'border-ok/50 text-ok',
  Closed: 'border-line text-soft',
};

const SLA_LABEL = {
  'on-track': ['On track', 'text-ok'],
  'at-risk': ['At risk', 'text-high'],
  breached: ['Breached', 'text-crit'],
  met: ['Met', 'text-soft'],
};

export function PriorityBadge({ priority }) {
  return (
    <span className="chip">
      <span className={`size-2 rounded-full ${PRIORITY[priority]}`} />
      {priority}
    </span>
  );
}

export function StatusBadge({ status }) {
  return <span className={`chip bg-transparent ${STATUS[status]}`}>{status}</span>;
}

export function SlaBadge({ ticket, showTime = false }) {
  const state = slaState(ticket);
  const [label, color] = SLA_LABEL[state];
  const open = state !== 'met' && !ticket.resolvedAt;
  return (
    <span className={`text-xs font-semibold whitespace-nowrap ${color}`}>
      {label}
      {showTime && open && <span className="font-medium text-soft"> · {timeLeft(ticket.resolveDueAt)}</span>}
    </span>
  );
}

export function Avatar({ name, size = 28 }) {
  const initials = (name ?? '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className="inline-grid shrink-0 place-items-center rounded-full border border-line bg-alt font-bold text-soft"
    >
      {initials}
    </span>
  );
}

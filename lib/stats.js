import { connectDB } from './db';
import { Ticket } from './models';
import { slaState } from './sla';
import { OPEN_STATUSES, PRIORITIES, STATUSES, CATEGORIES } from './constants';

const DAY = 86_400_000;

// Everything the SLA dashboard shows, computed from MongoDB.
export async function getStats(days = 14) {
  await connectDB();
  const now = new Date();
  const since = new Date(now.getTime() - (days - 1) * DAY);
  since.setHours(0, 0, 0, 0);

  const [byStatus, byPriority, byCategory, created, resolved, workload, tickets] = await Promise.all([
    Ticket.aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]),
    Ticket.aggregate([{ $match: { status: { $in: OPEN_STATUSES } } }, { $group: { _id: '$priority', n: { $sum: 1 } } }]),
    Ticket.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$category', n: { $sum: 1 } } }]),
    Ticket.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, n: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      { $match: { resolvedAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$resolvedAt' } }, n: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      { $match: { status: { $in: OPEN_STATUSES }, assignee: { $ne: null } } },
      { $group: { _id: '$assignee', open: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'agent' } },
      { $unwind: '$agent' },
      { $project: { name: '$agent.name', open: 1 } },
      { $sort: { open: -1 } },
    ]),
    Ticket.find({ $or: [{ status: { $in: OPEN_STATUSES } }, { resolvedAt: { $gte: new Date(now.getTime() - 30 * DAY) } }] })
      .select('status priority createdAt updatedAt resolvedAt resolveDueAt responseDueAt firstResponseAt')
      .lean(),
  ]);

  const count = (rows, key) => rows.find((r) => r._id === key)?.n ?? 0;

  // SLA over open tickets plus tickets resolved in the last 30 days
  const states = tickets.map((t) => ({ t, s: slaState(t, now) }));
  const open = states.filter(({ t }) => OPEN_STATUSES.includes(t.status));
  const finished = states.filter(({ t }) => !OPEN_STATUSES.includes(t.status));
  const met = finished.filter(({ s }) => s === 'met').length;
  const responded = tickets.filter((t) => t.firstResponseAt);
  const respondedInTime = responded.filter((t) => t.firstResponseAt <= t.responseDueAt).length;
  const resolveHours = finished.map(({ t }) => (new Date(t.resolvedAt) - new Date(t.createdAt)) / 3600_000);

  const trend = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since.getTime() + i * DAY);
    const key = d.toISOString().slice(0, 10);
    trend.push({
      day: d.toLocaleDateString('en-CA', { month: 'short', day: 'numeric' }),
      created: count(created, key),
      resolved: count(resolved, key),
    });
  }

  return {
    totals: {
      open: open.length,
      unassigned: await Ticket.countDocuments({ status: { $in: OPEN_STATUSES }, assignee: null }),
      breached: open.filter(({ s }) => s === 'breached').length,
      atRisk: open.filter(({ s }) => s === 'at-risk').length,
      slaCompliance: finished.length ? Math.round((met / finished.length) * 100) : 100,
      responseCompliance: responded.length ? Math.round((respondedInTime / responded.length) * 100) : 100,
      avgResolveHours: resolveHours.length ? Math.round((resolveHours.reduce((a, b) => a + b, 0) / resolveHours.length) * 10) / 10 : 0,
      resolved30: finished.length,
    },
    byStatus: STATUSES.map((s) => ({ name: s, value: count(byStatus, s) })),
    byPriority: PRIORITIES.map((p) => ({ name: p, value: count(byPriority, p) })),
    byCategory: CATEGORIES.map((c) => ({ name: c, value: count(byCategory, c) })).filter((c) => c.value).sort((a, b) => b.value - a.value),
    workload: workload.map((w) => ({ name: w.name, open: w.open })),
    trend,
    sla: {
      open: ['on-track', 'at-risk', 'breached'].map((s) => ({ name: s, value: open.filter((o) => o.s === s).length })),
    },
  };
}

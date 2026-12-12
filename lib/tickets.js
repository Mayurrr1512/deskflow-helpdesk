import mongoose from 'mongoose';
import { connectDB } from './db';
import { Ticket, User, nextTicketNumber } from './models';
import { dueDates } from './sla';
import { CATEGORIES, PRIORITIES, STATUSES, OPEN_STATUSES, isStaff } from './constants';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const PEOPLE = 'name email role department';
const id = (v) => (v ? String(v._id ?? v) : null);
const person = (p) => (p && p._id ? { id: id(p), name: p.name, email: p.email, role: p.role, department: p.department } : null);

// Plain JSON shape sent to the browser.
export function serialize(t, viewer) {
  const staff = isStaff(viewer);
  return {
    id: id(t),
    number: t.number,
    title: t.title,
    description: t.description,
    category: t.category,
    priority: t.priority,
    status: t.status,
    requester: person(t.requester),
    assignee: person(t.assignee),
    comments: (t.comments ?? [])
      .filter((c) => staff || !c.internal)
      .map((c) => ({ id: id(c), body: c.body, internal: c.internal, author: person(c.author), createdAt: c.createdAt?.toISOString() })),
    history: staff
      ? (t.history ?? []).map((h) => ({ field: h.field, from: h.from, to: h.to, at: h.at?.toISOString(), actor: person(h.actor) }))
      : [],
    responseDueAt: t.responseDueAt?.toISOString() ?? null,
    resolveDueAt: t.resolveDueAt?.toISOString() ?? null,
    firstResponseAt: t.firstResponseAt?.toISOString() ?? null,
    resolvedAt: t.resolvedAt?.toISOString() ?? null,
    createdAt: t.createdAt?.toISOString(),
    updatedAt: t.updatedAt?.toISOString(),
    commentCount: (t.comments ?? []).filter((c) => staff || !c.internal).length,
  };
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listTickets(viewer, f = {}) {
  await connectDB();
  const q = {};
  if (!isStaff(viewer)) q.requester = viewer.id;
  if (f.status === 'open') q.status = { $in: OPEN_STATUSES };
  else if (STATUSES.includes(f.status)) q.status = f.status;
  if (PRIORITIES.includes(f.priority)) q.priority = f.priority;
  if (CATEGORIES.includes(f.category)) q.category = f.category;
  if (isStaff(viewer)) {
    if (f.assignee === 'me') q.assignee = viewer.id;
    else if (f.assignee === 'none') q.assignee = null;
    else if (mongoose.isValidObjectId(f.assignee)) q.assignee = f.assignee;
  }
  if (f.q?.trim()) {
    const rx = new RegExp(escapeRegex(f.q.trim()), 'i');
    q.$or = [{ title: rx }, { number: rx }, { description: rx }];
  }
  const sort = f.sort === 'due' ? { resolveDueAt: 1 } : f.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
  const docs = await Ticket.find(q)
    .sort(sort)
    .limit(Math.min(Number(f.limit) || 200, 500))
    .populate('requester assignee', PEOPLE)
    .select('-history -description')
    .lean();
  return docs.map((t) => serialize(t, viewer));
}

async function loadForViewer(viewer, ticketId) {
  if (!mongoose.isValidObjectId(ticketId)) throw new HttpError(404, 'Ticket not found');
  const t = await Ticket.findById(ticketId);
  if (!t) throw new HttpError(404, 'Ticket not found');
  if (!isStaff(viewer) && String(t.requester) !== viewer.id) throw new HttpError(404, 'Ticket not found');
  return t;
}

async function populated(ticketId, viewer) {
  const t = await Ticket.findById(ticketId)
    .populate('requester assignee comments.author history.actor', PEOPLE)
    .lean();
  return serialize(t, viewer);
}

export async function getTicket(viewer, ticketId) {
  await connectDB();
  await loadForViewer(viewer, ticketId);
  return populated(ticketId, viewer);
}

export async function createTicket(viewer, body) {
  await connectDB();
  const title = String(body.title ?? '').trim();
  const description = String(body.description ?? '').trim();
  if (title.length < 5) throw new HttpError(400, 'Give the ticket a short title (at least 5 characters).');
  if (description.length < 10) throw new HttpError(400, 'Describe the issue (at least 10 characters).');
  const priority = PRIORITIES.includes(body.priority) ? body.priority : 'Medium';
  const category = CATEGORIES.includes(body.category) ? body.category : 'Other';
  const now = new Date();
  const t = await Ticket.create({
    number: await nextTicketNumber(),
    title,
    description,
    priority,
    category,
    requester: viewer.id,
    history: [{ actor: viewer.id, field: 'created', to: 'New', at: now }],
    ...dueDates(priority, now),
  });
  return populated(t._id, viewer);
}

export async function updateTicket(viewer, ticketId, patch) {
  await connectDB();
  const t = await loadForViewer(viewer, ticketId);
  const staff = isStaff(viewer);
  const changes = [];
  const set = (field, value, label = value, before = t[field]) => {
    if (String(t[field] ?? '') === String(value ?? '')) return;
    changes.push({ actor: viewer.id, field, from: before ? String(before) : '', to: label ? String(label) : '', at: new Date() });
    t[field] = value;
  };

  if (staff) {
    if (patch.priority !== undefined) {
      if (!PRIORITIES.includes(patch.priority)) throw new HttpError(400, 'Unknown priority');
      if (patch.priority !== t.priority) {
        set('priority', patch.priority);
        Object.assign(t, dueDates(patch.priority, t.createdAt)); // SLA clock re-based on the new priority
      }
    }
    if (patch.category !== undefined) {
      if (!CATEGORIES.includes(patch.category)) throw new HttpError(400, 'Unknown category');
      set('category', patch.category);
    }
    if (patch.assignee !== undefined) {
      let label = 'Unassigned';
      if (patch.assignee) {
        const agent = await User.findById(patch.assignee).lean();
        if (!agent || !isStaff(agent)) throw new HttpError(400, 'Tickets can only be assigned to agents');
        label = agent.name;
      }
      const previous = t.assignee ? (await User.findById(t.assignee).lean())?.name : '';
      set('assignee', patch.assignee || null, label, previous);
      if (patch.assignee && t.status === 'New' && patch.status === undefined) set('status', 'In Progress');
    }
    if (patch.status !== undefined) {
      if (!STATUSES.includes(patch.status)) throw new HttpError(400, 'Unknown status');
      set('status', patch.status);
    }
  } else if (patch.status !== undefined) {
    // Requesters can confirm a fix (close) or reopen a resolved ticket.
    if (t.status === 'Resolved' && patch.status === 'Closed') set('status', 'Closed');
    else if (['Resolved', 'Closed'].includes(t.status) && patch.status === 'In Progress') set('status', 'In Progress');
    else throw new HttpError(403, 'You can only close or reopen your own resolved tickets');
  } else {
    throw new HttpError(403, 'Only agents can change ticket details');
  }

  const now = new Date();
  if (['Resolved', 'Closed'].includes(t.status) && !t.resolvedAt) t.resolvedAt = now;
  if (t.status === 'Closed' && !t.closedAt) t.closedAt = now;
  if (OPEN_STATUSES.includes(t.status)) {
    t.resolvedAt = undefined;
    t.closedAt = undefined;
  }
  if (staff && changes.length && !t.firstResponseAt) t.firstResponseAt = now;
  t.history.push(...changes);
  await t.save();
  return populated(t._id, viewer);
}

export async function addComment(viewer, ticketId, body) {
  await connectDB();
  const t = await loadForViewer(viewer, ticketId);
  const text = String(body.body ?? '').trim();
  if (!text) throw new HttpError(400, 'Write a message first');
  const staff = isStaff(viewer);
  const internal = staff && Boolean(body.internal);
  t.comments.push({ author: viewer.id, body: text.slice(0, 5000), internal });
  if (staff && !internal && !t.firstResponseAt) t.firstResponseAt = new Date();
  // A requester replying to a ticket that waits on them puts it back in the queue.
  if (!staff && t.status === 'On Hold') {
    t.history.push({ actor: viewer.id, field: 'status', from: 'On Hold', to: 'In Progress', at: new Date() });
    t.status = 'In Progress';
  }
  await t.save();
  return populated(t._id, viewer);
}

export async function listAgents() {
  await connectDB();
  const agents = await User.find({ role: { $in: ['agent', 'admin'] } }).sort({ name: 1 }).lean();
  return agents.map(person);
}

export async function listUsers() {
  await connectDB();
  const users = await User.find().sort({ role: 1, name: 1 }).lean();
  const counts = await Ticket.aggregate([{ $group: { _id: '$requester', n: { $sum: 1 } } }]);
  const byId = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  return users.map((u) => ({ ...person(u), tickets: byId[id(u)] ?? 0, createdAt: u.createdAt?.toISOString() }));
}

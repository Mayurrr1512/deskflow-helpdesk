import mongoose, { Schema } from 'mongoose';
import { ROLES, STATUSES, PRIORITIES, CATEGORIES } from './constants';

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'requester' },
    department: { type: String, default: '' },
  },
  { timestamps: true }
);

const CommentSchema = new Schema(
  {
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    body: { type: String, required: true, maxlength: 5000 },
    internal: { type: Boolean, default: false }, // internal notes are hidden from requesters
  },
  { timestamps: true }
);

const HistorySchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: 'User' },
    field: String,
    from: String,
    to: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const TicketSchema = new Schema(
  {
    number: { type: String, unique: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, maxlength: 10000 },
    category: { type: String, enum: CATEGORIES, default: 'Other' },
    priority: { type: String, enum: PRIORITIES, default: 'Medium' },
    status: { type: String, enum: STATUSES, default: 'New' },
    requester: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignee: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    comments: [CommentSchema],
    history: [HistorySchema],
    responseDueAt: Date,
    resolveDueAt: Date,
    firstResponseAt: Date,
    resolvedAt: Date,
    closedAt: Date,
  },
  { timestamps: true }
);

TicketSchema.index({ status: 1, priority: 1 });
TicketSchema.index({ assignee: 1, status: 1 });
TicketSchema.index({ requester: 1, createdAt: -1 });
TicketSchema.index({ title: 'text', description: 'text', number: 'text' });

const CounterSchema = new Schema({ _id: String, seq: Number });

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
export const Ticket = mongoose.models.Ticket || mongoose.model('Ticket', TicketSchema);
export const Counter = mongoose.models.Counter || mongoose.model('Counter', CounterSchema);

// INC0001001, INC0001002, ... like ServiceNow incident numbers.
export async function nextTicketNumber() {
  const c = await Counter.findByIdAndUpdate('ticket', { $inc: { seq: 1 } }, { upsert: true, new: true });
  return 'INC' + String(1000 + c.seq).padStart(7, '0');
}

export const ROLES = ['requester', 'agent', 'admin'];
export const STATUSES = ['New', 'In Progress', 'On Hold', 'Resolved', 'Closed'];
export const OPEN_STATUSES = ['New', 'In Progress', 'On Hold'];
export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
export const CATEGORIES = ['Hardware', 'Software', 'Network', 'Access', 'Email', 'ERP', 'Other'];

// SLA targets in hours, per priority (similar to an ITIL incident matrix).
export const SLA = {
  Critical: { response: 1, resolve: 4 },
  High: { response: 4, resolve: 24 },
  Medium: { response: 8, resolve: 72 },
  Low: { response: 24, resolve: 120 },
};

export const isStaff = (user) => user?.role === 'agent' || user?.role === 'admin';

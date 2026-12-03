export const STATUSES = ['Pending', 'In Progress', 'Submitted'];
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

export const SUBJECT_COLORS = [
  '#c9481f', // terracotta
  '#2f6fdb', // blue
  '#1f7a74', // teal
  '#8a4fd1', // violet
  '#d1962a', // amber
  '#2d8a57', // green
  '#c2417a', // rose
  '#5b6b80', // slate
];

export const isSubmitted = (a) => a.status === 'Submitted';

export const isOverdue = (a, now = new Date()) => !isSubmitted(a) && new Date(a.dueAt) < now;

/** The status shown to the user: Overdue is derived, never stored. */
export const effectiveStatus = (a, now = new Date()) => (isOverdue(a, now) ? 'Overdue' : a.status);

/** 'on-time' | 'late' | null (null when not submitted). */
export function submissionTiming(a) {
  if (!isSubmitted(a) || !a.submittedAt) return null;
  return new Date(a.submittedAt) <= new Date(a.dueAt) ? 'on-time' : 'late';
}

export function summarize(assignments, now = new Date()) {
  const out = { total: assignments.length, pending: 0, inProgress: 0, completed: 0, overdue: 0 };
  for (const a of assignments) {
    if (isSubmitted(a)) out.completed += 1;
    else if (isOverdue(a, now)) out.overdue += 1;
    else if (a.status === 'In Progress') out.inProgress += 1;
    else out.pending += 1;
  }
  out.open = out.pending + out.inProgress;
  return out;
}

export const byDue = (a, b) => new Date(a.dueAt) - new Date(b.dueAt);

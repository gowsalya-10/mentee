import { effectiveStatus, submissionTiming } from '../lib/assignments.js';
import { countdown, urgency } from '../lib/dates.js';

const STATUS_CLASS = {
  Pending: 'st-pending',
  'In Progress': 'st-progress',
  Submitted: 'st-done',
  Overdue: 'st-overdue',
};

export function StatusBadge({ assignment, now }) {
  const s = effectiveStatus(assignment, now);
  return <span className={`badge ${STATUS_CLASS[s]}`}>{s}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge pr-${priority.toLowerCase()}`}>{priority}</span>;
}

export function TimingBadge({ assignment }) {
  const t = submissionTiming(assignment);
  if (!t) return null;
  return <span className={`badge ${t === 'late' ? 'st-overdue' : 'st-done'}`}>{t === 'late' ? 'Late' : 'On time'}</span>;
}

/** "2 days left" / "Overdue by 1 day"; renders nothing for submitted work. */
export function Countdown({ assignment, now }) {
  if (assignment.status === 'Submitted') return null;
  const u = urgency(assignment.dueAt, now);
  return <span className={`countdown cd-${u}`}>{countdown(assignment.dueAt, now)}</span>;
}

export function SubjectDot({ subject }) {
  return <span className="dot" style={{ background: subject?.color || 'var(--muted)' }} aria-hidden="true" />;
}

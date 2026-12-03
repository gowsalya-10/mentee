import { Link } from 'react-router-dom';
import { Countdown, PriorityBadge, StatusBadge, SubjectDot } from './Badges.jsx';
import { STATUSES } from '../lib/assignments.js';
import { fmtDateTime } from '../lib/dates.js';

/**
 * One assignment line. `actions` toggles the status select / edit / delete controls.
 */
export default function AssignmentRow({ a, subject, now, onStatus, onEdit, onDelete, showSubject = true, actions = true }) {
  const done = a.status === 'Submitted';
  return (
    <li className={`arow ${done ? 'is-done' : ''}`}>
      <span className="arow-bar" style={{ background: subject?.color || 'var(--muted)' }} aria-hidden="true" />
      <div className="arow-main">
        <div className="arow-title">
          <strong>{a.title}</strong>
          {a.attachmentUrl && (
            <a className="link small" href={a.attachmentUrl} target="_blank" rel="noreferrer noopener">
              Attachment ↗
            </a>
          )}
        </div>
        <div className="arow-meta">
          {showSubject && subject && (
            <Link to={`/subjects/${subject.id}`} className="arow-subject">
              <SubjectDot subject={subject} /> {subject.name}
            </Link>
          )}
          <span className="muted">{fmtDateTime(a.dueAt)}</span>
          <Countdown assignment={a} now={now} />
        </div>
      </div>

      <div className="arow-tags">
        <PriorityBadge priority={a.priority} />
        <StatusBadge assignment={a} now={now} />
      </div>

      {actions && (
        <div className="arow-actions">
          <select value={a.status} onChange={(e) => onStatus(a, e.target.value)} aria-label={`Status for ${a.title}`}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button type="button" className="icon-btn" onClick={() => onEdit(a)} aria-label={`Edit ${a.title}`} title="Edit">
            ✎
          </button>
          <button type="button" className="icon-btn danger" onClick={() => onDelete(a)} aria-label={`Delete ${a.title}`} title="Delete">
            🗑
          </button>
        </div>
      )}
    </li>
  );
}

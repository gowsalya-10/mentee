import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext.jsx';
import { byDue, isOverdue } from '../lib/assignments.js';
import { countdown, MS_DAY } from '../lib/dates.js';

/** In-app reminders: overdue work plus anything due within the user's reminder window. */
export default function NotificationBell({ now }) {
  const { assignments, settings, subjectById } = useData();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const alerts = useMemo(() => {
    if (!settings.inAppAlerts) return [];
    const horizon = now.getTime() + settings.reminderDays * MS_DAY;
    return assignments
      .filter((a) => a.status !== 'Submitted' && (isOverdue(a, now) || new Date(a.dueAt).getTime() <= horizon))
      .sort(byDue);
  }, [assignments, settings, now]);

  return (
    <div className="bell" ref={ref}>
      <button type="button" className="icon-btn bell-btn" onClick={() => setOpen((o) => !o)} aria-label={`Reminders${alerts.length ? `, ${alerts.length} active` : ''}`} aria-expanded={open}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
          <path d="M10 20a2 2 0 0 0 4 0" />
        </svg>
        {alerts.length > 0 && <span className="bell-count">{alerts.length > 9 ? '9+' : alerts.length}</span>}
      </button>

      {open && (
        <div className="bell-pop" role="dialog" aria-label="Reminders">
          <div className="bell-pop-head">
            <strong>Reminders</strong>
            <Link to="/settings" onClick={() => setOpen(false)} className="link small">
              Preferences
            </Link>
          </div>
          {!settings.inAppAlerts ? (
            <p className="muted pad">In-app alerts are switched off in Settings.</p>
          ) : alerts.length === 0 ? (
            <p className="muted pad">You’re all caught up. Nothing is due in the next {settings.reminderDays} day{settings.reminderDays > 1 ? 's' : ''}.</p>
          ) : (
            <ul className="bell-list">
              {alerts.slice(0, 8).map((a) => (
                <li key={a.id}>
                  <Link to={`/subjects/${a.subjectId}`} onClick={() => setOpen(false)}>
                    <span className="dot" style={{ background: subjectById[a.subjectId]?.color }} />
                    <span className="bell-text">
                      <strong>{a.title}</strong>
                      <small className={isOverdue(a, now) ? 'text-danger' : 'muted'}>{countdown(a.dueAt, now)}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {settings.emailReminders && <p className="bell-foot muted small">Email reminders are on (sent by the backend once connected).</p>}
        </div>
      )}
    </div>
  );
}

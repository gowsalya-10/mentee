import { useMemo, useState } from 'react';
import { addDays, dayKey, isSameDay, startOfDay } from '../lib/dates.js';
import { isOverdue } from '../lib/assignments.js';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Month calendar. `compact` renders dots only (dashboard); the full version
 * shows up to 2 titles per day (deadlines page).
 */
export default function Calendar({ assignments, subjectById, selected, onSelect, compact = false, now = new Date() }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date(selected || now);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const byDay = useMemo(() => {
    const map = {};
    for (const a of assignments) (map[dayKey(a.dueAt)] ||= []).push(a);
    return map;
  }, [assignments]);

  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const lead = (first.getDay() + 6) % 7; // Monday-first
    const start = addDays(first, -lead);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [cursor]);

  const shift = (n) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + n, 1));
  const label = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const today = startOfDay(now);

  return (
    <div className={`cal ${compact ? 'cal-compact' : ''}`}>
      <div className="cal-head">
        <strong>{label}</strong>
        <div className="cal-nav">
          <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month">
            ‹
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() => {
              setCursor(new Date(today.getFullYear(), today.getMonth(), 1));
              onSelect?.(today);
            }}
          >
            Today
          </button>
          <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="Next month">
            ›
          </button>
        </div>
      </div>

      <div className="cal-grid cal-weekdays">
        {WEEKDAYS.map((w) => (
          <span key={w}>{compact ? w[0] : w}</span>
        ))}
      </div>

      <div className="cal-grid">
        {days.map((d) => {
          const items = byDay[dayKey(d)] || [];
          const outside = d.getMonth() !== cursor.getMonth();
          const isToday = isSameDay(d, today);
          const isSel = selected && isSameDay(d, selected);
          const hasOverdue = items.some((a) => isOverdue(a, now));
          return (
            <button
              type="button"
              key={d.toISOString()}
              className={`cal-day ${outside ? 'out' : ''} ${isToday ? 'today' : ''} ${isSel ? 'sel' : ''}`}
              onClick={() => onSelect?.(d)}
              aria-label={`${d.toDateString()}${items.length ? `, ${items.length} due` : ''}`}
              aria-pressed={!!isSel}
            >
              <span className="cal-num">{d.getDate()}</span>
              {compact ? (
                <span className="cal-dots">
                  {items.slice(0, 3).map((a) => (
                    <i key={a.id} style={{ background: hasOverdue && isOverdue(a, now) ? 'var(--danger)' : subjectById[a.subjectId]?.color || 'var(--muted)' }} />
                  ))}
                </span>
              ) : (
                <span className="cal-items">
                  {items.slice(0, 2).map((a) => (
                    <span
                      key={a.id}
                      className={`cal-chip ${a.status === 'Submitted' ? 'done' : ''}`}
                      style={{ '--c': isOverdue(a, now) ? 'var(--danger)' : subjectById[a.subjectId]?.color || 'var(--muted)' }}
                    >
                      {a.title}
                    </span>
                  ))}
                  {items.length > 2 && <span className="cal-more">+{items.length - 2} more</span>}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import AssignmentRow from '../components/AssignmentRow.jsx';
import Calendar from '../components/Calendar.jsx';
import EmptyState from '../components/EmptyState.jsx';
import useAssignmentDialogs from '../components/useAssignmentDialogs.jsx';
import { useData } from '../context/DataContext.jsx';
import { byDue, isOverdue } from '../lib/assignments.js';
import { addDays, fmtDate, isSameDay, startOfDay } from '../lib/dates.js';
import { useDocumentTitle } from '../lib/hooks.js';

function groupTimeline(list, now) {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const weekEnd = addDays(today, 8);
  const groups = [
    { key: 'overdue', title: 'Overdue', items: [] },
    { key: 'today', title: 'Today', items: [] },
    { key: 'tomorrow', title: 'Tomorrow', items: [] },
    { key: 'week', title: 'Next 7 days', items: [] },
    { key: 'later', title: 'Later', items: [] },
  ];
  const at = (k) => groups.find((g) => g.key === k).items;
  for (const a of list) {
    const due = new Date(a.dueAt);
    if (isOverdue(a, now)) at('overdue').push(a);
    else if (isSameDay(due, today)) at('today').push(a);
    else if (isSameDay(due, tomorrow)) at('tomorrow').push(a);
    else if (due < weekEnd) at('week').push(a);
    else at('later').push(a);
  }
  return groups.filter((g) => g.items.length);
}

export default function Deadlines() {
  useDocumentTitle('Deadlines');
  const { now } = useOutletContext();
  const { assignments, subjectById, settings, subjects, ready } = useData();
  const dialogs = useAssignmentDialogs();
  const [view, setView] = useState(settings.defaultView || 'calendar');
  const [showDone, setShowDone] = useState(false);
  const [picked, setPicked] = useState(() => startOfDay(new Date()));

  // Follow the saved default once settings finish loading.
  useEffect(() => {
    if (ready) setView(settings.defaultView || 'calendar');
  }, [ready, settings.defaultView]);

  const visible = useMemo(() => assignments.filter((a) => showDone || a.status !== 'Submitted').sort(byDue), [assignments, showDone]);
  const groups = useMemo(() => groupTimeline(visible, now), [visible, now]);
  const dayItems = useMemo(() => visible.filter((a) => isSameDay(a.dueAt, picked)), [visible, picked]);
  const overdueCount = useMemo(() => assignments.filter((a) => isOverdue(a, now)).length, [assignments, now]);

  const rowFor = (a) => (
    <AssignmentRow
      key={a.id}
      a={a}
      now={now}
      subject={subjectById[a.subjectId]}
      onStatus={dialogs.changeStatus}
      onEdit={dialogs.openEdit}
      onDelete={dialogs.askDelete}
    />
  );

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Module 5</p>
          <h1>Deadlines</h1>
          <p className="muted">See what’s coming, and how long you have.</p>
        </div>
        <div className="head-tools">
          <div className="seg" role="tablist" aria-label="View">
            {['calendar', 'timeline'].map((v) => (
              <button key={v} type="button" role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>
                {v === 'calendar' ? 'Calendar' : 'Timeline'}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-primary" onClick={dialogs.openAdd} disabled={subjects.length === 0}>
            + Add
          </button>
        </div>
      </header>

      {settings.inAppAlerts && overdueCount > 0 && (
        <div className="alert alert-error" role="alert">
          <strong>{overdueCount} deadline{overdueCount > 1 ? 's have' : ' has'} passed.</strong> Submit or reschedule {overdueCount > 1 ? 'them' : 'it'} to clear the alert.
        </div>
      )}

      <label className="check">
        <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} />
        <span>Show submitted work</span>
      </label>

      {assignments.length === 0 ? (
        <div className="card">
          <EmptyState title="No deadlines yet" text="Add assignments and they’ll appear here." />
        </div>
      ) : view === 'calendar' ? (
        <div className="cal-layout">
          <section className="card">
            <Calendar assignments={visible} subjectById={subjectById} selected={picked} onSelect={setPicked} now={now} />
          </section>
          <section className="card">
            <div className="card-head">
              <h2>{fmtDate(picked)}</h2>
              <span className="muted small">{dayItems.length} due</span>
            </div>
            {dayItems.length ? <ul className="alist">{dayItems.map(rowFor)}</ul> : <p className="muted pad-sm">No deadlines on this day.</p>}
          </section>
        </div>
      ) : groups.length === 0 ? (
        <div className="card">
          <EmptyState title="All clear" text="No open deadlines right now." />
        </div>
      ) : (
        <div className="timeline">
          {groups.map((g) => (
            <section key={g.key} className={`tl-group tl-${g.key}`}>
              <h2 className="tl-title">
                {g.title} <span>{g.items.length}</span>
              </h2>
              <ul className="alist card">{g.items.map(rowFor)}</ul>
            </section>
          ))}
        </div>
      )}
      {dialogs.dialogs}
    </>
  );
}

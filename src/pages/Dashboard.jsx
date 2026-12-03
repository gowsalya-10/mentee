import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import AssignmentRow from '../components/AssignmentRow.jsx';
import Calendar from '../components/Calendar.jsx';
import { Donut, ProgressBars } from '../components/Charts.jsx';
import EmptyState from '../components/EmptyState.jsx';
import useAssignmentDialogs from '../components/useAssignmentDialogs.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { byDue, isOverdue, summarize } from '../lib/assignments.js';
import { addDays, fmtDate, greeting, isSameDay, startOfDay } from '../lib/dates.js';
import { useDocumentTitle } from '../lib/hooks.js';

export default function Dashboard() {
  useDocumentTitle('Dashboard');
  const { now } = useOutletContext();
  const { user } = useAuth();
  const { ready, subjects, assignments, subjectById, loadSample } = useData();
  const toast = useToast();
  const dialogs = useAssignmentDialogs();
  const [picked, setPicked] = useState(null);

  const stats = useMemo(() => summarize(assignments, now), [assignments, now]);

  const today = useMemo(
    () => assignments.filter((a) => a.status !== 'Submitted' && isSameDay(a.dueAt, now) && !isOverdue(a, now)).sort(byDue),
    [assignments, now]
  );

  const dueSoon = useMemo(() => {
    const end = addDays(startOfDay(now), 8).getTime(); // today + next 7 days
    return assignments
      .filter((a) => a.status !== 'Submitted' && !isOverdue(a, now) && !isSameDay(a.dueAt, now) && new Date(a.dueAt).getTime() < end)
      .sort(byDue);
  }, [assignments, now]);

  const overdue = useMemo(() => assignments.filter((a) => isOverdue(a, now)).sort(byDue), [assignments, now]);

  const perSubject = useMemo(
    () =>
      subjects
        .map((s) => {
          const list = assignments.filter((a) => a.subjectId === s.id);
          return { id: s.id, label: s.name, color: s.color, total: list.length, done: list.filter((a) => a.status === 'Submitted').length };
        })
        .filter((r) => r.total > 0),
    [subjects, assignments]
  );

  const pickedItems = useMemo(
    () => (picked ? assignments.filter((a) => isSameDay(a.dueAt, picked)).sort(byDue) : []),
    [assignments, picked]
  );

  const cards = [
    { label: 'Total', value: stats.total, tone: 'neutral', hint: 'all assignments' },
    { label: 'Pending', value: stats.open, tone: 'info', hint: `${stats.inProgress} in progress` },
    { label: 'Completed', value: stats.completed, tone: 'good', hint: 'submitted' },
    { label: 'Overdue', value: stats.overdue, tone: stats.overdue ? 'bad' : 'neutral', hint: stats.overdue ? 'needs attention' : 'nothing late' },
  ];

  const firstName = user?.name?.split(' ')[0] || 'there';
  const rowProps = (a) => ({
    key: a.id,
    a,
    now,
    subject: subjectById[a.subjectId],
    onStatus: dialogs.changeStatus,
    onEdit: dialogs.openEdit,
    onDelete: dialogs.askDelete,
  });

  if (ready && subjects.length === 0 && assignments.length === 0) {
    return (
      <>
        <header className="page-head">
          <div>
            <p className="eyebrow">{fmtDate(now)}</p>
            <h1>
              {greeting(now)}, {firstName}
            </h1>
          </div>
        </header>
        <div className="card">
          <EmptyState
            title="Your desk is empty"
            text="Add your first subject, then drop in assignments with their deadlines. Or load sample data to look around."
            action={
              <div className="btn-row">
                <Link to="/subjects" className="btn btn-primary">
                  Add a subject
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={async () => {
                    await loadSample();
                    toast.success('Sample data loaded.');
                  }}
                >
                  Load sample data
                </button>
              </div>
            }
          />
        </div>
      </>
    );
  }

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">{fmtDate(now)}</p>
          <h1>
            {greeting(now)}, {firstName}
          </h1>
          <p className="muted">
            {stats.overdue > 0
              ? `${stats.overdue} overdue and ${today.length} due today.`
              : today.length > 0
                ? `${today.length} thing${today.length > 1 ? 's' : ''} due today.`
                : 'Nothing due today. A good day to get ahead.'}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={dialogs.openAdd} disabled={subjects.length === 0}>
          + Add assignment
        </button>
      </header>

      <section className="stat-grid" aria-label="Summary">
        {cards.map((c) => (
          <div key={c.label} className={`stat stat-${c.tone}`}>
            <span className="stat-label">{c.label}</span>
            <strong className="stat-value">{c.value}</strong>
            <span className="stat-hint">{c.hint}</span>
          </div>
        ))}
      </section>

      <div className="dash-grid">
        <div className="stack">
          {overdue.length > 0 && (
            <section className="card card-alert">
              <div className="card-head">
                <h2>Overdue</h2>
                <span className="badge st-overdue">{overdue.length}</span>
              </div>
              <ul className="alist">{overdue.map((a) => <AssignmentRow {...rowProps(a)} />)}</ul>
            </section>
          )}

          <section className="card">
            <div className="card-head">
              <h2>Due today</h2>
              <span className="muted small">{today.length || 'none'}</span>
            </div>
            {today.length ? (
              <ul className="alist">{today.map((a) => <AssignmentRow {...rowProps(a)} />)}</ul>
            ) : (
              <p className="muted pad-sm">Nothing due today.</p>
            )}
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Due soon</h2>
              <Link to="/assignments" className="link small">
                View all →
              </Link>
            </div>
            {dueSoon.length ? (
              <ul className="alist">{dueSoon.map((a) => <AssignmentRow {...rowProps(a)} />)}</ul>
            ) : (
              <p className="muted pad-sm">No other deadlines in the next 7 days.</p>
            )}
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card-head">
              <h2>Progress by subject</h2>
            </div>
            {perSubject.length ? (
              <>
                <div className="donut-wrap">
                  <Donut
                    segments={perSubject.map((r) => ({ label: r.label, value: r.total, color: r.color }))}
                    centerTop={`${stats.total ? Math.round((stats.completed / stats.total) * 100) : 0}%`}
                    centerBottom="submitted"
                  />
                </div>
                <ProgressBars rows={perSubject} />
              </>
            ) : (
              <p className="muted pad-sm">Add assignments to see progress here.</p>
            )}
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Calendar</h2>
              <Link to="/deadlines" className="link small">
                Full view →
              </Link>
            </div>
            <Calendar compact assignments={assignments} subjectById={subjectById} selected={picked} onSelect={setPicked} now={now} />
            {picked && (
              <div className="cal-picked">
                <strong>{fmtDate(picked)}</strong>
                {pickedItems.length === 0 ? (
                  <p className="muted small">No deadlines this day.</p>
                ) : (
                  <ul className="alist alist-flat">
                    {pickedItems.map((a) => (
                      <AssignmentRow {...rowProps(a)} actions={false} />
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
      {dialogs.dialogs}
    </>
  );
}

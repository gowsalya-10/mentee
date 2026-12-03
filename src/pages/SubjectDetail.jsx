import { useMemo } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import AssignmentRow from '../components/AssignmentRow.jsx';
import EmptyState from '../components/EmptyState.jsx';
import useAssignmentDialogs from '../components/useAssignmentDialogs.jsx';
import { useData } from '../context/DataContext.jsx';
import { byDue, summarize } from '../lib/assignments.js';
import { useDocumentTitle } from '../lib/hooks.js';

export default function SubjectDetail() {
  const { id } = useParams();
  const { now } = useOutletContext();
  const { ready, subjectById, assignments } = useData();
  const subject = subjectById[id];
  useDocumentTitle(subject?.name || 'Subject');
  const dialogs = useAssignmentDialogs({ defaultSubjectId: id });

  const list = useMemo(() => assignments.filter((a) => a.subjectId === id).sort(byDue), [assignments, id]);
  const stats = useMemo(() => summarize(list, now), [list, now]);

  if (!ready) return null;
  if (!subject) {
    return (
      <div className="card">
        <EmptyState
          title="Subject not found"
          text="It may have been deleted."
          action={
            <Link to="/subjects" className="btn btn-primary">
              Back to subjects
            </Link>
          }
        />
      </div>
    );
  }

  const open = list.filter((a) => a.status !== 'Submitted');
  const done = list.filter((a) => a.status === 'Submitted');
  const row = (a) => (
    <AssignmentRow
      key={a.id}
      a={a}
      now={now}
      subject={subject}
      showSubject={false}
      onStatus={dialogs.changeStatus}
      onEdit={dialogs.openEdit}
      onDelete={dialogs.askDelete}
    />
  );

  return (
    <>
      <Link to="/subjects" className="link small back">
        ← All subjects
      </Link>
      <header className="page-head subject-head" style={{ '--c': subject.color }}>
        <div>
          <p className="eyebrow">{subject.code || 'Subject'}</p>
          <h1>{subject.name}</h1>
          <p className="muted">{subject.faculty || 'Faculty not set'}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={dialogs.openAdd}>
          + Add assignment
        </button>
      </header>

      <section className="stat-grid stat-grid-sm">
        <div className="stat stat-neutral">
          <span className="stat-label">Total</span>
          <strong className="stat-value">{stats.total}</strong>
        </div>
        <div className="stat stat-info">
          <span className="stat-label">Open</span>
          <strong className="stat-value">{stats.open}</strong>
        </div>
        <div className="stat stat-good">
          <span className="stat-label">Submitted</span>
          <strong className="stat-value">{stats.completed}</strong>
        </div>
        <div className={`stat ${stats.overdue ? 'stat-bad' : 'stat-neutral'}`}>
          <span className="stat-label">Overdue</span>
          <strong className="stat-value">{stats.overdue}</strong>
        </div>
      </section>

      {list.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No assignments for this subject"
            text="Add the first one and its deadline will show up everywhere."
            action={
              <button type="button" className="btn btn-primary" onClick={dialogs.openAdd}>
                Add assignment
              </button>
            }
          />
        </div>
      ) : (
        <div className="stack">
          <section className="card">
            <div className="card-head">
              <h2>Open</h2>
              <span className="muted small">{open.length}</span>
            </div>
            {open.length ? <ul className="alist">{open.map(row)}</ul> : <p className="muted pad-sm">All caught up for this subject.</p>}
          </section>
          {done.length > 0 && (
            <section className="card">
              <div className="card-head">
                <h2>Submitted</h2>
                <span className="muted small">{done.length}</span>
              </div>
              <ul className="alist">{done.map(row)}</ul>
            </section>
          )}
        </div>
      )}
      {dialogs.dialogs}
    </>
  );
}

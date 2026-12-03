import { useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import AssignmentRow from '../components/AssignmentRow.jsx';
import EmptyState from '../components/EmptyState.jsx';
import useAssignmentDialogs from '../components/useAssignmentDialogs.jsx';
import { useData } from '../context/DataContext.jsx';
import { effectiveStatus, PRIORITIES, PRIORITY_RANK, STATUSES } from '../lib/assignments.js';
import { useDocumentTitle } from '../lib/hooks.js';

const SORTS = {
  'due-asc': { label: 'Due date: soonest first', fn: (a, b) => new Date(a.dueAt) - new Date(b.dueAt) },
  'due-desc': { label: 'Due date: latest first', fn: (a, b) => new Date(b.dueAt) - new Date(a.dueAt) },
  priority: { label: 'Priority: high to low', fn: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || new Date(a.dueAt) - new Date(b.dueAt) },
  title: { label: 'Title: A to Z', fn: (a, b) => a.title.localeCompare(b.title) },
};

export default function Assignments() {
  useDocumentTitle('Assignments');
  const { now } = useOutletContext();
  const { subjects, assignments, subjectById } = useData();
  const dialogs = useAssignmentDialogs();
  const [params, setParams] = useSearchParams();

  const [q, setQ] = useState('');
  const subject = params.get('subject') || 'all';
  const status = params.get('status') || 'all';
  const priority = params.get('priority') || 'all';
  const sort = params.get('sort') || 'due-asc';

  const setParam = (key, value, fallback = 'all') => {
    const next = new URLSearchParams(params);
    if (value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return assignments
      .filter((a) => {
        if (subject !== 'all' && a.subjectId !== subject) return false;
        if (priority !== 'all' && a.priority !== priority) return false;
        if (status !== 'all' && effectiveStatus(a, now) !== status) return false;
        if (needle) {
          const hay = `${a.title} ${a.description} ${subjectById[a.subjectId]?.name || ''}`.toLowerCase();
          if (!hay.includes(needle)) return false;
        }
        return true;
      })
      .sort((SORTS[sort] || SORTS['due-asc']).fn);
  }, [assignments, q, subject, status, priority, sort, now, subjectById]);

  const filtersOn = q || subject !== 'all' || status !== 'all' || priority !== 'all';
  const clear = () => {
    setQ('');
    setParams({}, { replace: true });
  };

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Module 4</p>
          <h1>Assignments</h1>
          <p className="muted">Add, track and update everything that’s due.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={dialogs.openAdd} disabled={subjects.length === 0} title={subjects.length === 0 ? 'Add a subject first' : undefined}>
          + Add assignment
        </button>
      </header>

      <section className="card filters" aria-label="Search and filters">
        <label className="field grow">
          <span className="sr">Search</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, description or subject…" />
        </label>
        <label className="field">
          <span>Subject</span>
          <select value={subject} onChange={(e) => setParam('subject', e.target.value)}>
            <option value="all">All subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Status</span>
          <select value={status} onChange={(e) => setParam('status', e.target.value)}>
            <option value="all">All statuses</option>
            {[...STATUSES, 'Overdue'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Priority</span>
          <select value={priority} onChange={(e) => setParam('priority', e.target.value)}>
            <option value="all">All priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Sort by</span>
          <select value={sort} onChange={(e) => setParam('sort', e.target.value, 'due-asc')}>
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
        </label>
      </section>

      <p className="result-line muted small" aria-live="polite">
        Showing {filtered.length} of {assignments.length}
        {filtersOn && (
          <button type="button" className="link small" onClick={clear}>
            Clear filters
          </button>
        )}
      </p>

      {assignments.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No assignments yet"
            text={subjects.length === 0 ? 'Add a subject first, then create assignments under it.' : 'Add your first assignment and its deadline.'}
            action={
              subjects.length > 0 && (
                <button type="button" className="btn btn-primary" onClick={dialogs.openAdd}>
                  Add assignment
                </button>
              )
            }
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            title="Nothing matches"
            text="Try a different search or loosen the filters."
            action={
              <button type="button" className="btn btn-ghost" onClick={clear}>
                Clear filters
              </button>
            }
          />
        </div>
      ) : (
        <section className="card">
          <ul className="alist">
            {filtered.map((a) => (
              <AssignmentRow
                key={a.id}
                a={a}
                now={now}
                subject={subjectById[a.subjectId]}
                onStatus={dialogs.changeStatus}
                onEdit={dialogs.openEdit}
                onDelete={dialogs.askDelete}
              />
            ))}
          </ul>
        </section>
      )}
      {dialogs.dialogs}
    </>
  );
}

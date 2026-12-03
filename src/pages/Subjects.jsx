import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/EmptyState.jsx';
import SubjectForm from '../components/SubjectForm.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { isOverdue } from '../lib/assignments.js';
import { useDocumentTitle } from '../lib/hooks.js';

export default function Subjects() {
  useDocumentTitle('Subjects');
  const { subjects, assignments, addSubject, editSubject, deleteSubject } = useData();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | 'new' | subject
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const now = new Date();

  const counts = useMemo(() => {
    const map = {};
    for (const s of subjects) {
      const list = assignments.filter((a) => a.subjectId === s.id);
      map[s.id] = {
        total: list.length,
        done: list.filter((a) => a.status === 'Submitted').length,
        overdue: list.filter((a) => isOverdue(a, now)).length,
      };
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjects, assignments]);

  const save = async (payload) => {
    if (editing === 'new') {
      await addSubject(payload);
      toast.success('Subject added.');
    } else {
      await editSubject(editing.id, payload);
      toast.success('Subject updated.');
    }
    setEditing(null);
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await deleteSubject(deleting.id);
      toast.success('Subject deleted.');
      setDeleting(null);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Module 3</p>
          <h1>Subjects</h1>
          <p className="muted">Everything you’re studying this semester.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          + Add subject
        </button>
      </header>

      {subjects.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No subjects yet"
            text="Create a subject for each course. Assignments are grouped under them."
            action={
              <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
                Add your first subject
              </button>
            }
          />
        </div>
      ) : (
        <ul className="subject-grid">
          {subjects.map((s) => {
            const c = counts[s.id];
            const pct = c.total ? Math.round((c.done / c.total) * 100) : 0;
            return (
              <li key={s.id} className="subject-card" style={{ '--c': s.color }}>
                <Link to={`/subjects/${s.id}`} className="subject-link">
                  <div className="subject-top">
                    <span className="subject-code">{s.code || 'No code'}</span>
                    {c.overdue > 0 && <span className="badge st-overdue">{c.overdue} overdue</span>}
                  </div>
                  <h3>{s.name}</h3>
                  <p className="muted small">{s.faculty || 'Faculty not set'}</p>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${pct}%`, background: s.color }} />
                  </div>
                  <p className="small muted">
                    {c.total} assignment{c.total === 1 ? '' : 's'} · {c.done} submitted
                  </p>
                </Link>
                <div className="subject-actions">
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => setEditing(s)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-ghost btn-xs danger" onClick={() => setDeleting(s)}>
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && <SubjectForm initial={editing === 'new' ? null : editing} onSave={save} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message={
            counts[deleting.id]?.total
              ? `This also deletes its ${counts[deleting.id].total} assignment${counts[deleting.id].total === 1 ? '' : 's'}. This can’t be undone.`
              : 'This subject has no assignments. This can’t be undone.'
          }
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
          busy={busy}
        />
      )}
    </>
  );
}

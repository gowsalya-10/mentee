import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { TimingBadge, SubjectDot } from '../components/Badges.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Modal from '../components/Modal.jsx';
import { useData } from '../context/DataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { submissionTiming } from '../lib/assignments.js';
import { fmtDateTime, fromInputValue, toInputValue } from '../lib/dates.js';
import { useDocumentTitle } from '../lib/hooks.js';

const validUrl = (s) => {
  if (!s) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

function SubmissionForm({ assignment, openList, onSave, onClose }) {
  const [targetId, setTargetId] = useState(assignment?.id || openList[0]?.id || '');
  const target = assignment || openList.find((a) => a.id === targetId);
  const [submittedAt, setSubmittedAt] = useState(toInputValue(assignment?.submittedAt || new Date()));
  const [link, setLink] = useState(assignment?.submissionLink || '');
  const [notes, setNotes] = useState(assignment?.notes || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const when = submittedAt && !Number.isNaN(new Date(submittedAt).getTime()) ? new Date(submittedAt) : null;
  const preview = target && when ? (when <= new Date(target.dueAt) ? 'on-time' : 'late') : null;

  const submit = async (e) => {
    e.preventDefault();
    if (!target) return setError('Choose an assignment.');
    if (!when) return setError('Pick the date and time you submitted.');
    if (!validUrl(link.trim())) return setError('The link must start with http:// or https://');
    setBusy(true);
    try {
      await onSave(target, { submittedAt: fromInputValue(submittedAt), submissionLink: link.trim(), notes: notes.trim() });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal
      wide
      title={assignment ? 'Edit submission' : 'Record a submission'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="submission-form" className="btn btn-primary" disabled={busy || !target}>
            {busy ? 'Saving…' : 'Save submission'}
          </button>
        </>
      }
    >
      <form id="submission-form" className="form" onSubmit={submit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}
        {assignment ? (
          <p>
            <strong>{assignment.title}</strong>
            <br />
            <span className="muted small">Due {fmtDateTime(assignment.dueAt)}</span>
          </p>
        ) : (
          <label className="field">
            <span>Assignment</span>
            <select value={targetId} onChange={(e) => setTargetId(e.target.value)}>
              {openList.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="field">
          <span>Submitted on</span>
          <input type="datetime-local" value={submittedAt} onChange={(e) => setSubmittedAt(e.target.value)} />
          {preview && (
            <em className={`field-hint ${preview === 'late' ? 'text-danger' : 'text-good'}`}>
              {preview === 'late' ? 'This will be marked as late.' : 'This will be marked as on time.'}
            </em>
          )}
        </label>
        <label className="field">
          <span>Submission link (optional)</span>
          <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://github.com/you/project" />
        </label>
        <label className="field">
          <span>Notes (optional)</span>
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Where you submitted it, feedback received, anything to remember…" maxLength={600} />
        </label>
      </form>
    </Modal>
  );
}

export default function Submissions() {
  useDocumentTitle('Submissions');
  useOutletContext();
  const { assignments, subjectById, editAssignment } = useData();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | 'new' | assignment
  const [filter, setFilter] = useState('all');

  const submitted = useMemo(
    () => assignments.filter((a) => a.status === 'Submitted').sort((a, b) => new Date(b.submittedAt || b.dueAt) - new Date(a.submittedAt || a.dueAt)),
    [assignments]
  );
  const open = useMemo(() => assignments.filter((a) => a.status !== 'Submitted').sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt)), [assignments]);

  const onTime = submitted.filter((a) => submissionTiming(a) === 'on-time').length;
  const late = submitted.filter((a) => submissionTiming(a) === 'late').length;
  const rate = submitted.length ? Math.round((onTime / submitted.length) * 100) : 0;

  const shown = submitted.filter((a) => filter === 'all' || submissionTiming(a) === filter);

  const save = async (target, patch) => {
    await editAssignment(target.id, { ...patch, status: 'Submitted' });
    toast.success('Submission saved.');
    setEditing(null);
  };

  const undo = async (a) => {
    try {
      await editAssignment(a.id, { status: 'In Progress', submittedAt: null });
      toast.info(`“${a.title}” moved back to In Progress.`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">Module 6</p>
          <h1>Submissions</h1>
          <p className="muted">Keep a record of what you handed in, and when.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')} disabled={open.length === 0} title={open.length === 0 ? 'No open assignments to submit' : undefined}>
          + Record submission
        </button>
      </header>

      <section className="stat-grid stat-grid-sm">
        <div className="stat stat-neutral">
          <span className="stat-label">Submitted</span>
          <strong className="stat-value">{submitted.length}</strong>
        </div>
        <div className="stat stat-good">
          <span className="stat-label">On time</span>
          <strong className="stat-value">{onTime}</strong>
        </div>
        <div className={`stat ${late ? 'stat-bad' : 'stat-neutral'}`}>
          <span className="stat-label">Late</span>
          <strong className="stat-value">{late}</strong>
        </div>
        <div className="stat stat-info">
          <span className="stat-label">On-time rate</span>
          <strong className="stat-value">{submitted.length ? `${rate}%` : '—'}</strong>
        </div>
      </section>

      {submitted.length > 0 && (
        <div className="seg seg-left" role="tablist" aria-label="Filter submissions">
          {[
            ['all', 'All'],
            ['on-time', 'On time'],
            ['late', 'Late'],
          ].map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={filter === k} className={filter === k ? 'on' : ''} onClick={() => setFilter(k)}>
              {label}
            </button>
          ))}
        </div>
      )}

      {submitted.length === 0 ? (
        <div className="card">
          <EmptyState title="Nothing submitted yet" text="When you hand something in, record it here with the date, a link and notes." />
        </div>
      ) : shown.length === 0 ? (
        <div className="card">
          <EmptyState title="No matching submissions" />
        </div>
      ) : (
        <ul className="sub-list">
          {shown.map((a) => {
            const s = subjectById[a.subjectId];
            return (
              <li key={a.id} className="card sub-card">
                <div className="sub-top">
                  <div>
                    <strong>{a.title}</strong>
                    <div className="arow-meta">
                      {s && (
                        <span className="arow-subject">
                          <SubjectDot subject={s} /> {s.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <TimingBadge assignment={a} />
                </div>
                <dl className="sub-dates">
                  <div>
                    <dt>Due</dt>
                    <dd>{fmtDateTime(a.dueAt)}</dd>
                  </div>
                  <div>
                    <dt>Submitted</dt>
                    <dd>{a.submittedAt ? fmtDateTime(a.submittedAt) : '—'}</dd>
                  </div>
                </dl>
                {a.submissionLink && (
                  <a className="link small" href={a.submissionLink} target="_blank" rel="noreferrer noopener">
                    Open submission ↗
                  </a>
                )}
                {a.notes && <p className="sub-notes">{a.notes}</p>}
                <div className="sub-actions">
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => setEditing(a)}>
                    Edit details
                  </button>
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => undo(a)}>
                    Mark not submitted
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing && <SubmissionForm assignment={editing === 'new' ? null : editing} openList={open} onSave={save} onClose={() => setEditing(null)} />}
    </>
  );
}

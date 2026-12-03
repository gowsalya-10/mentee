import { useState } from 'react';
import Modal from './Modal.jsx';
import { PRIORITIES, STATUSES } from '../lib/assignments.js';
import { fromInputValue, toInputValue } from '../lib/dates.js';

const defaultDue = () => {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  d.setHours(17, 0, 0, 0);
  return toInputValue(d);
};

const validUrl = (s) => {
  if (!s) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

export default function AssignmentForm({ initial, subjects, defaultSubjectId, onSave, onClose }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    description: initial?.description || '',
    subjectId: initial?.subjectId || defaultSubjectId || subjects[0]?.id || '',
    dueAt: initial ? toInputValue(initial.dueAt) : defaultDue(),
    priority: initial?.priority || 'Medium',
    status: initial?.status || 'Pending',
    attachmentUrl: initial?.attachmentUrl || '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = 'Give the assignment a title.';
    if (!form.subjectId) errs.subjectId = 'Choose a subject.';
    if (!form.dueAt || Number.isNaN(new Date(form.dueAt).getTime())) errs.dueAt = 'Pick a due date and time.';
    if (!validUrl(form.attachmentUrl.trim())) errs.attachmentUrl = 'Enter a full link starting with http:// or https://';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      await onSave({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        attachmentUrl: form.attachmentUrl.trim(),
        dueAt: fromInputValue(form.dueAt),
      });
    } catch (err) {
      setErrors({ form: err.message });
      setBusy(false);
    }
  };

  return (
    <Modal
      wide
      title={initial ? 'Edit assignment' : 'Add assignment'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="assignment-form" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Add assignment'}
          </button>
        </>
      }
    >
      <form id="assignment-form" className="form" onSubmit={submit} noValidate>
        {errors.form && <div className="alert alert-error">{errors.form}</div>}

        <label className={`field ${errors.title ? 'has-error' : ''}`}>
          <span>Title</span>
          <input value={form.title} onChange={set('title')} placeholder="e.g. Binary tree traversal lab" maxLength={120} />
          {errors.title && <em className="field-error">{errors.title}</em>}
        </label>

        <label className="field">
          <span>Description</span>
          <textarea value={form.description} onChange={set('description')} rows={3} placeholder="What is expected? Any instructions from the faculty?" maxLength={800} />
        </label>

        <div className="row-2">
          <label className={`field ${errors.subjectId ? 'has-error' : ''}`}>
            <span>Subject</span>
            <select value={form.subjectId} onChange={set('subjectId')}>
              {subjects.length === 0 && <option value="">No subjects yet</option>}
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {s.code ? ` (${s.code})` : ''}
                </option>
              ))}
            </select>
            {errors.subjectId && <em className="field-error">{errors.subjectId}</em>}
          </label>

          <label className={`field ${errors.dueAt ? 'has-error' : ''}`}>
            <span>Due date & time</span>
            <input type="datetime-local" value={form.dueAt} onChange={set('dueAt')} />
            {errors.dueAt && <em className="field-error">{errors.dueAt}</em>}
          </label>
        </div>

        <div className="row-2">
          <label className="field">
            <span>Priority</span>
            <select value={form.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Status</span>
            <select value={form.status} onChange={set('status')}>
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>

        <label className={`field ${errors.attachmentUrl ? 'has-error' : ''}`}>
          <span>Attachment link (optional)</span>
          <input type="url" value={form.attachmentUrl} onChange={set('attachmentUrl')} placeholder="https://drive.google.com/…" />
          {errors.attachmentUrl && <em className="field-error">{errors.attachmentUrl}</em>}
        </label>
      </form>
    </Modal>
  );
}

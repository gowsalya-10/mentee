import { useState } from 'react';
import Modal from './Modal.jsx';
import { SUBJECT_COLORS } from '../lib/assignments.js';

export default function SubjectForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({
    name: initial?.name || '',
    code: initial?.code || '',
    faculty: initial?.faculty || '',
    color: initial?.color || SUBJECT_COLORS[0],
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Subject name is required.');
    setBusy(true);
    try {
      await onSave({ ...form, name: form.name.trim(), code: form.code.trim(), faculty: form.faculty.trim() });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal
      title={initial ? 'Edit subject' : 'Add subject'}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="subject-form" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Add subject'}
          </button>
        </>
      }
    >
      <form id="subject-form" className="form" onSubmit={submit} noValidate>
        {error && <div className="alert alert-error">{error}</div>}
        <label className="field">
          <span>Subject name</span>
          <input value={form.name} onChange={set('name')} placeholder="e.g. Data Structures" maxLength={80} />
        </label>
        <div className="row-2">
          <label className="field">
            <span>Code</span>
            <input value={form.code} onChange={set('code')} placeholder="CS301" maxLength={20} />
          </label>
          <label className="field">
            <span>Faculty</span>
            <input value={form.faculty} onChange={set('faculty')} placeholder="Dr. Meera Nair" maxLength={60} />
          </label>
        </div>
        <fieldset className="field">
          <legend>Colour tag</legend>
          <div className="swatches">
            {SUBJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className={`swatch ${form.color === c ? 'on' : ''}`}
                style={{ background: c }}
                onClick={() => setForm((f) => ({ ...f, color: c }))}
                aria-label={`Colour ${c}`}
                aria-pressed={form.color === c}
              />
            ))}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}

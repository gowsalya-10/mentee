import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from './AuthShell.jsx';
import PasswordField from './PasswordField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../lib/hooks.js';

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

export default function Signup() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', course: '', semester: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (form.password.length < 8) errs.password = 'Use at least 8 characters.';
    else if (!/\d/.test(form.password) || !/[A-Za-z]/.test(form.password)) errs.password = 'Mix letters and numbers.';
    if (form.confirm !== form.password) errs.confirm = 'Passwords don’t match.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your desk"
      subtitle="It takes a minute. No more missed deadlines."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form className="form" onSubmit={submit} noValidate>
        {errors.form && (
          <div className="alert alert-error" role="alert">
            {errors.form}
          </div>
        )}
        <label className={`field ${errors.name ? 'has-error' : ''}`}>
          <span>Full name</span>
          <input value={form.name} onChange={set('name')} autoComplete="name" placeholder="Aarav Sharma" />
          {errors.name && <em className="field-error">{errors.name}</em>}
        </label>
        <label className={`field ${errors.email ? 'has-error' : ''}`}>
          <span>Email</span>
          <input type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@college.edu" />
          {errors.email && <em className="field-error">{errors.email}</em>}
        </label>
        <div className="row-2 row-2-wide-left">
          <label className="field">
            <span>Course (optional)</span>
            <input value={form.course} onChange={set('course')} placeholder="B.Tech CSE" />
          </label>
          <label className="field">
            <span>Semester</span>
            <select value={form.semester} onChange={set('semester')}>
              <option value="">—</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>
        <PasswordField value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" placeholder="8+ characters" />
        <PasswordField label="Confirm password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} autoComplete="new-password" />
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}

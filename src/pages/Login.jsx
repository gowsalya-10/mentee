import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthShell from './AuthShell.jsx';
import PasswordField from './PasswordField.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../lib/hooks.js';

export default function Login() {
  useDocumentTitle('Sign in');
  const { login, demo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dest = location.state?.from || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (!form.password) errs.password = 'Enter your password.';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      await login(form);
      navigate(dest, { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
      setBusy(false);
    }
  };

  const tryDemo = async () => {
    setBusy(true);
    try {
      await demo();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to see what’s due next."
      footer={
        <>
          New to MenteeDesk? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <form className="form" onSubmit={submit} noValidate>
        {errors.form && (
          <div className="alert alert-error" role="alert">
            {errors.form}
          </div>
        )}
        <label className={`field ${errors.email ? 'has-error' : ''}`}>
          <span>Email</span>
          <input type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@college.edu" />
          {errors.email && <em className="field-error">{errors.email}</em>}
        </label>
        <PasswordField value={form.password} onChange={set('password')} error={errors.password} autoComplete="current-password" />
        <div className="between">
          <span />
          <Link to="/forgot-password" className="link small">
            Forgot password?
          </Link>
        </div>
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="divider">
        <span>or</span>
      </div>
      <button type="button" className="btn btn-ghost btn-block" onClick={tryDemo} disabled={busy}>
        Explore with a demo account
      </button>
    </AuthShell>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthShell from './AuthShell.jsx';
import PasswordField from './PasswordField.jsx';
import { auth } from '../lib/api.js';
import { useDocumentTitle } from '../lib/hooks.js';

/**
 * Demo flow: confirm the email exists, then set a new password right here.
 * With a real backend this becomes "email me a reset link".
 */
export default function ForgotPassword() {
  useDocumentTitle('Reset password');
  const [step, setStep] = useState('email'); // email | reset | done
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const checkEmail = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.');
    setBusy(true);
    setError('');
    try {
      if (await auth.emailExists(email)) setStep('reset');
      else setError('No account found with that email.');
    } finally {
      setBusy(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    if (password.length < 8 || !/\d/.test(password) || !/[A-Za-z]/.test(password)) {
      return setError('Use at least 8 characters, mixing letters and numbers.');
    }
    setBusy(true);
    setError('');
    try {
      await auth.resetPassword({ email, password });
      setStep('done');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={step === 'done' ? 'Password updated' : 'Reset your password'}
      subtitle={step === 'email' ? 'Enter the email you signed up with.' : step === 'reset' ? `Choose a new password for ${email}.` : 'You can sign in with your new password now.'}
      footer={<Link to="/login">← Back to sign in</Link>}
    >
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {step === 'email' && (
        <form className="form" onSubmit={checkEmail} noValidate>
          <label className="field">
            <span>Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@college.edu" />
          </label>
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Checking…' : 'Continue'}
          </button>
        </form>
      )}

      {step === 'reset' && (
        <form className="form" onSubmit={reset} noValidate>
          <PasswordField label="New password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" placeholder="8+ characters" />
          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Saving…' : 'Update password'}
          </button>
        </form>
      )}

      {step === 'done' && (
        <Link to="/login" className="btn btn-primary btn-block">
          Go to sign in
        </Link>
      )}
    </AuthShell>
  );
}

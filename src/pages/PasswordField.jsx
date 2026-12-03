import { useState } from 'react';

export default function PasswordField({ label = 'Password', value, onChange, error, autoComplete, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span>{label}</span>
      <div className="pw">
        <input type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} placeholder={placeholder} />
        <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      {error && <em className="field-error">{error}</em>}
    </label>
  );
}

import Logo from '../components/Logo.jsx';

/** Two-panel layout shared by login, signup and forgot-password. */
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <section className="auth-art" aria-hidden="true">
        <Logo size={36} />
        <div className="auth-art-copy">
          <h2>Every deadline, on one desk.</h2>
          <p>Track subjects, assignments and submissions without the last-minute scramble.</p>
        </div>
        <ul className="auth-demo">
          <li>
            <span className="dot" style={{ background: '#c9481f' }} />
            <span>Binary tree lab</span>
            <em>Due today</em>
          </li>
          <li>
            <span className="dot" style={{ background: '#2f6fdb' }} />
            <span>Process scheduling report</span>
            <em>2 days left</em>
          </li>
          <li className="done">
            <span className="dot" style={{ background: '#1f7a74' }} />
            <span>SQL joins practice set</span>
            <em>Submitted</em>
          </li>
        </ul>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-logo">
            <Logo />
          </div>
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
          {children}
          {footer && <p className="auth-foot">{footer}</p>}
        </div>
      </section>
    </div>
  );
}

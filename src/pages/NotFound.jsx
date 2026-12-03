import { Link } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { useDocumentTitle } from '../lib/hooks.js';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="notfound">
      <Logo size={40} />
      <h1>404</h1>
      <p className="muted">That page isn’t on the desk.</p>
      <Link to="/dashboard" className="btn btn-primary">
        Back to dashboard
      </Link>
    </div>
  );
}

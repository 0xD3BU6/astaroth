import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuth.jsx';
import Spinner from '../../components/Spinner.jsx';
import site from '../../config/site.js';

/**
 * Wraps every /admin route. Shows the key prompt when logged out, the children
 * when the key checks out.
 */
export default function AdminGate({ children }) {
  const { status, login } = useAdminAuth();
  const [value, setValue] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = `admin · ${site.name}`;
  }, [pathname]);

  if (status === 'checking') {
    return <Spinner label="checking key…" />;
  }

  if (status === 'in') return children;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(value.trim());
    } catch (err) {
      setError(err.status === 401 ? 'that key was rejected.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-login">
      <h1>
        <i className="fa-solid fa-lock" /> admin
      </h1>
      <p>Enter the admin key to manage posts. This is the `ADMIN_KEY` value from the server's .env file.</p>
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="admin-key">admin key</label>
          <input
            id="admin-key"
            type="password"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="current-password"
            autoFocus
            required
          />
        </div>
        {error && <div className="editor-status editor-status--err">{error}</div>}
        <button className="pill-btn" type="submit" disabled={busy || !value.trim()}>
          {busy ? 'checking…' : 'unlock'} <i className="fa-solid fa-arrow-right" />
        </button>
      </form>
      <p style={{ marginTop: '1.5rem', fontSize: '0.75rem' }}>
        <Link to="/">← back to the site</Link>
      </p>
    </div>
  );
}

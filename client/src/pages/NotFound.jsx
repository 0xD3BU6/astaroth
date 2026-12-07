import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import site from '../config/site.js';

export default function NotFound() {
  useEffect(() => {
    document.title = `page not found :( · ${site.name}`;
  }, []);
  return (
    <div className="container notfound">
      <i className="fa-solid fa-plug-circle-xmark" />
      <h1>page not found :(</h1>
      <p className="muted">that route doesn't resolve to anything.</p>
      <Link to="/" className="pill-btn" style={{ marginTop: '1rem' }}>
        <i className="fa fa-home" /> back home
      </Link>
    </div>
  );
}

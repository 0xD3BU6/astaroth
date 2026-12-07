import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useDebounced } from '../hooks/useApi.js';
import Spinner from '../components/Spinner.jsx';
import site from '../config/site.js';

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

/** Highlight query terms in a snippet without dangerouslySetInnerHTML. */
function Highlight({ text, query }) {
  const parts = useMemo(() => {
    if (!query) return [text];
    const rx = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
    return text.split(rx);
  }, [text, query]);
  return parts.map((p, i) =>
    p.toLowerCase() === query.toLowerCase() ? <mark key={i}>{p}</mark> : <span key={i}>{p}</span>
  );
}

export default function Search() {
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState(params.get('q') || '');
  const debounced = useDebounced(term, 300);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `search · ${site.name}`;
    inputRef.current?.focus();
  }, []);

  // Ctrl/Cmd+K jumps to the field from anywhere on the page.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const q = debounced.trim();
    setParams(q ? { q } : {}, { replace: true });
    if (q.length < 2) {
      setResults(null);
      return undefined;
    }
    setLoading(true);
    let alive = true;
    api
      .search(q)
      .then((r) => alive && setResults(r))
      .catch(() => alive && setResults({ results: [], total: 0, query: q }))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [debounced, setParams]);

  return (
    <div className="container search-page">
      {/* hero */}
      <section className="search-hero">
        <span className="search-hero__badge" aria-hidden="true">
          <i className="fa-solid fa-magnifying-glass" />
        </span>
        <div className="search-hero__body">
          <span className="search-hero__kicker">site search</span>
          <h1 className="search-hero__title">Find a post fast</h1>
          <p className="search-hero__sub">
            Search by title, tag, page content, or short description.
          </p>
        </div>
      </section>

      {/* field */}
      <section className="search-panel">
        <span className="search-panel__label">search</span>
        <div className="search-panel__field">
          <input
            ref={inputRef}
            type="text"
            value={term}
            placeholder="Try postgres, ctf, tags, or a post title"
            onChange={(e) => setTerm(e.target.value)}
            aria-label="Search posts"
          />
          {term ? (
            <button className="search-panel__clear" onClick={() => setTerm('')} aria-label="Clear search">
              <i className="fa-solid fa-xmark" />
            </button>
          ) : (
            <kbd className="search-panel__kbd">Ctrl K</kbd>
          )}
        </div>
      </section>

      {/* results */}
      <div className="search-results">
        {loading && <Spinner label="searching…" />}

        {!loading && results && (
          <>
            <p className="muted search-results__count">
              {results.total} result{results.total === 1 ? '' : 's'} for “{results.query}”
            </p>
            {results.results.map((r) => (
              <Link key={r.slug} to={`/${r.slug}`} className="search-result">
                <h3>{r.title}</h3>
                <div className="muted" style={{ fontSize: '0.78rem' }}>
                  {fmtDate(r.date)} · {r.readTime} min · {r.tags.join(', ')}
                </div>
                {r.snippet && (
                  <p className="search-result__snippet">
                    <Highlight text={r.snippet} query={results.query} />
                  </p>
                )}
              </Link>
            ))}
            {!results.results.length && (
              <div className="empty-state">
                <i className="fa-solid fa-ghost" style={{ fontSize: '1.6rem' }} />
                <p>nothing found. try another term.</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* footer nav */}
      <nav className="page-nav" aria-label="Page navigation">
        <button className="page-nav__btn" onClick={() => navigate(-1)} aria-label="Go back">
          <i className="fa-solid fa-arrow-left" />
        </button>
        <Link className="page-nav__btn page-nav__btn--wide" to="/" aria-label="Home">
          <i className="fa-solid fa-house" />
        </Link>
      </nav>
    </div>
  );
}

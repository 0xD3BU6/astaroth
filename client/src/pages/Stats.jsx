import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import Spinner, { ErrorState } from '../components/Spinner.jsx';
import site from '../config/site.js';

const nf = new Intl.NumberFormat('en-US');

export default function Stats() {
  useEffect(() => {
    document.title = `stats · ${site.name}`;
  }, []);
  const { data, error, loading } = useApi(() => api.stats(), []);

  if (loading) return <div className="container"><Spinner /></div>;
  if (error) return <div className="container"><ErrorState message={error} /></div>;

  const { totals, byYear, topPosts, topTags } = data;
  const maxYear = Math.max(1, ...byYear.map((y) => y.count));
  const maxTag = Math.max(1, ...topTags.map((t) => t.count));

  const cards = [
    { label: 'posts', value: nf.format(totals.posts || 0), icon: 'fa-book' },
    { label: 'total words', value: nf.format(totals.words || 0), icon: 'fa-spell-check' },
    { label: 'total views', value: nf.format(totals.views || 0), icon: 'fa-eye' },
    { label: 'minutes to read', value: nf.format(totals.minutes || 0), icon: 'fa-clock' },
  ];

  return (
    <div className="container">
      <div className="page-heading">
        <h1>
          <i className="fa-solid fa-chart-bar" style={{ color: 'var(--color-accent)' }} /> site stats
        </h1>
        <p>numbers, updated live from the database</p>
      </div>

      <div className="stat-grid">
        {cards.map((c) => (
          <div className="stat-card" key={c.label}>
            <div className="stat-card__value">{c.value}</div>
            <div className="stat-card__label">
              <i className={`fa-solid ${c.icon}`} /> {c.label}
            </div>
          </div>
        ))}
      </div>

      <section className="stat-section">
        <h2>posts per year</h2>
        {byYear.map((y) => (
          <div className="bar-row" key={y.year}>
            <span className="bar-row__label">{y.year}</span>
            <span className="bar-row__track">
              <span className="bar-row__fill" style={{ width: `${(y.count / maxYear) * 100}%` }} />
            </span>
            <span className="bar-row__value">{y.count}</span>
          </div>
        ))}
      </section>

      <section className="stat-section">
        <h2>top tags</h2>
        {topTags.map((t) => (
          <div className="bar-row" key={t.tag}>
            <span className="bar-row__label">
              <Link to={`/tags/${t.tag}`}>#{t.tag}</Link>
            </span>
            <span className="bar-row__track">
              <span className="bar-row__fill" style={{ width: `${(t.count / maxTag) * 100}%` }} />
            </span>
            <span className="bar-row__value">{t.count}</span>
          </div>
        ))}
      </section>

      <section className="stat-section">
        <h2>most read</h2>
        <ul className="top-list">
          {topPosts.map((p) => (
            <li key={p.slug}>
              <Link to={`/${p.slug}`}>{p.title}</Link>
              <span className="muted">{nf.format(p.views)} views</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

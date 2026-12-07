import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import PostGrid from '../components/PostGrid.jsx';
import Spinner, { ErrorState } from '../components/Spinner.jsx';
import site from '../config/site.js';

const DIFFICULTIES = ['easy', 'medium', 'hard', 'insane'];
const OSES = ['linux', 'windows'];

const SORTS = [
  { key: 'recent', label: 'Recently owned' },
  { key: 'oldest', label: 'Oldest first' },
  { key: 'difficulty', label: 'Difficulty' },
  { key: 'title', label: 'Name (a–z)' },
];

const DIFF_RANK = { easy: 1, medium: 2, hard: 3, insane: 4 };

export default function Ctf() {
  const [platform, setPlatform] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [os, setOs] = useState('all');
  const [sort, setSort] = useState('recent');
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title = `ctf · ${site.name}`;
  }, []);

  const { data, error, loading } = useApi(
    () => api.listPosts({ page: 1, limit: 60, category: 'ctf' }),
    []
  );
  const machines = useMemo(() => data?.posts || [], [data]);

  // platform list comes from the data rather than a hard-coded set
  const platforms = useMemo(() => {
    const set = new Set(machines.map((m) => m.ctf?.platform).filter(Boolean));
    return [...set].sort();
  }, [machines]);

  const stats = useMemo(
    () => ({
      total: machines.length,
      pwned: machines.filter((m) => m.ctf?.pwned).length,
      linux: machines.filter((m) => (m.ctf?.os || '').toLowerCase() === 'linux').length,
      windows: machines.filter((m) => (m.ctf?.os || '').toLowerCase() === 'windows').length,
    }),
    [machines]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = machines.filter((m) => {
      const c = m.ctf || {};
      const okPlatform = platform === 'all' || c.platform === platform;
      const okDiff = difficulty === 'all' || (c.difficulty || '').toLowerCase() === difficulty;
      const okOs = os === 'all' || (c.os || '').toLowerCase() === os;
      const okQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        (m.excerpt || '').toLowerCase().includes(q) ||
        m.tags.some((t) => t.includes(q));
      return okPlatform && okDiff && okOs && okQuery;
    });

    const out = [...list];
    const owned = (m) => new Date(m.ctf?.pwned || m.date);
    if (sort === 'recent') out.sort((a, b) => owned(b) - owned(a));
    if (sort === 'oldest') out.sort((a, b) => owned(a) - owned(b));
    if (sort === 'title') out.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'difficulty') {
      out.sort(
        (a, b) =>
          (DIFF_RANK[(a.ctf?.difficulty || '').toLowerCase()] || 9) -
          (DIFF_RANK[(b.ctf?.difficulty || '').toLowerCase()] || 9)
      );
    }
    return out;
  }, [machines, platform, difficulty, os, sort, query]);

  const isFiltering =
    platform !== 'all' || difficulty !== 'all' || os !== 'all' || Boolean(query.trim());

  return (
    <div className="container ctf">
      <header className="ctf__head">
        <h1 className="ctf__title">Machines</h1>
        <p className="ctf__subtitle">God, please have mercy.</p>
      </header>

      <div className="ctf__stats">
        <div className="ctf-stat">
          <span className="ctf-stat__value">{stats.total}</span>
          <span className="ctf-stat__label">machines</span>
        </div>
        <div className="ctf-stat">
          <span className="ctf-stat__value">{stats.pwned}</span>
          <span className="ctf-stat__label">pwned</span>
        </div>
        <div className="ctf-stat">
          <span className="ctf-stat__value">{stats.linux}</span>
          <span className="ctf-stat__label">linux</span>
        </div>
        <div className="ctf-stat">
          <span className="ctf-stat__value">{stats.windows}</span>
          <span className="ctf-stat__label">windows</span>
        </div>
      </div>

      <section className="ctf-filters">
        <div className="ctf-filters__row">
          <span className="ctf-filters__label">platform</span>
          <div className="ctf-filters__opts">
            <FilterChip active={platform === 'all'} onClick={() => setPlatform('all')}>all</FilterChip>
            {platforms.map((p) => (
              <FilterChip key={p} active={platform === p} onClick={() => setPlatform(p)}>
                {p}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="ctf-filters__row">
          <span className="ctf-filters__label">difficulty</span>
          <div className="ctf-filters__opts">
            <FilterChip active={difficulty === 'all'} onClick={() => setDifficulty('all')}>all</FilterChip>
            {DIFFICULTIES.map((d) => (
              <FilterChip
                key={d}
                active={difficulty === d}
                onClick={() => setDifficulty(d)}
                tone={d}
              >
                {d}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="ctf-filters__row">
          <span className="ctf-filters__label">os</span>
          <div className="ctf-filters__opts">
            <FilterChip active={os === 'all'} onClick={() => setOs('all')}>all</FilterChip>
            {OSES.map((o) => (
              <FilterChip key={o} active={os === o} onClick={() => setOs(o)}>
                <i className={`fa-brands fa-${o}`} /> {o}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="ctf-filters__row">
          <span className="ctf-filters__label">sort</span>
          <div className="ctf-filters__opts">
            <select
              className="ctf-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort machines"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>

            <div className="ctf-search">
              <i className="fa-solid fa-magnifying-glass" />
              <input
                type="text"
                value={query}
                placeholder="Search machines…"
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search machines"
              />
              {query && (
                <button className="archive__clear" onClick={() => setQuery('')} aria-label="Clear search">
                  <i className="fa-solid fa-xmark" />
                </button>
              )}
            </div>
          </div>
          <span className="ctf-filters__count">
            {filtered.length} of {machines.length}
          </span>
        </div>
      </section>

      {loading && <Spinner />}
      {error && <ErrorState message={error} />}

      {data &&
        (filtered.length ? (
          <PostGrid posts={filtered} />
        ) : (
          <div className="empty-state">
            <i className="fa-solid fa-flag" style={{ fontSize: '1.6rem' }} />
            <p>
              {isFiltering
                ? 'No machines match those filters.'
                : 'No writeups yet — the first one goes here.'}
            </p>
          </div>
        ))}
    </div>
  );
}

function FilterChip({ active, onClick, tone, children }) {
  return (
    <button
      className={`ctf-chip ${active ? 'is-active' : ''} ${tone ? `tone-${tone}` : ''}`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

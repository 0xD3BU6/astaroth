import { SORTS } from '../hooks/usePostFilters.js';

/**
 * Search field + tag chips + sort row. Shared by the archive, projects and CTF
 * pages so filtering looks and behaves identically everywhere.
 */
export default function PostFilterBar({ filters, placeholder = 'Search posts…', showSorts = true }) {
  const {
    query, setQuery, activeTags, toggleTag, tagCounts, sort, setSort, reset, isFiltering,
  } = filters;

  return (
    <>
      <div className="archive__controls">
        <div className="archive__search">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            type="text"
            value={query}
            placeholder={placeholder}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={placeholder}
          />
          {query && (
            <button className="archive__clear" onClick={() => setQuery('')} aria-label="Clear search">
              <i className="fa-solid fa-xmark" />
            </button>
          )}
        </div>
      </div>

      {tagCounts.length > 0 && (
        <div className="archive__tags">
          {tagCounts.map(({ tag, count }) => (
            <button
              key={tag}
              className={`archive__tag ${activeTags.includes(tag) ? 'is-active' : ''}`}
              onClick={() => toggleTag(tag)}
            >
              {tag} ({count})
            </button>
          ))}
          {isFiltering && (
            <button className="archive__reset" onClick={reset}>
              <i className="fa-solid fa-xmark" /> clear
            </button>
          )}
        </div>
      )}

      {showSorts && (
        <div className="archive__sorts">
          {SORTS.map((s) => (
            <button
              key={s.key}
              className={`archive__sort ${sort === s.key ? 'is-active' : ''}`}
              onClick={() => setSort(s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

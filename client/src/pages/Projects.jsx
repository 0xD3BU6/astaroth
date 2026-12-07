import { useEffect, useMemo } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { usePostFilters } from '../hooks/usePostFilters.js';
import PostGrid from '../components/PostGrid.jsx';
import PostFilterBar from '../components/PostFilterBar.jsx';
import Spinner, { ErrorState } from '../components/Spinner.jsx';
import site from '../config/site.js';

export default function Projects() {
  useEffect(() => {
    document.title = `projects · ${site.name}`;
  }, []);

  const { data, error, loading } = useApi(
    () => api.listPosts({ page: 1, limit: 60, category: 'project' }),
    []
  );
  const posts = useMemo(() => data?.posts || [], [data]);
  const filters = usePostFilters(posts);

  const shipped = posts.filter((p) => p.project?.status).length;

  return (
    <div className="container archive">
      <header className="archive__head">
        <h1 className="archive__title">Projects</h1>
        <p className="archive__subtitle">Things I built, and what they taught me.</p>

        <div className="archive__stats">
          <span>
            <i className="fa-solid fa-code-branch" /> <strong>{posts.length}</strong>{' '}
            project{posts.length === 1 ? '' : 's'}
          </span>
          <span>
            <i className="fa-solid fa-circle-check" /> <strong>{shipped}</strong> shipped
          </span>
          <span>
            <i className="fa-solid fa-tags" /> <strong>{filters.tagCounts.length}</strong>{' '}
            tag{filters.tagCounts.length === 1 ? '' : 's'}
          </span>
        </div>

        <PostFilterBar filters={filters} placeholder="Search projects…" />
      </header>

      {loading && <Spinner />}
      {error && <ErrorState message={error} />}

      {data && (
        <>
          {filters.isFiltering && (
            <p className="archive__count muted">
              {filters.filtered.length} of {posts.length} shown
            </p>
          )}
          <PostGrid posts={filters.filtered} />
        </>
      )}
    </div>
  );
}

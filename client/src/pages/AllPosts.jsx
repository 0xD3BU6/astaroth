import { useEffect, useMemo } from 'react';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import { usePostFilters } from '../hooks/usePostFilters.js';
import PostGrid from '../components/PostGrid.jsx';
import PostFilterBar from '../components/PostFilterBar.jsx';
import Spinner, { ErrorState } from '../components/Spinner.jsx';
import site from '../config/site.js';

export default function AllPosts() {
  useEffect(() => {
    document.title = `all posts · ${site.name}`;
  }, []);

  // Fetch the archive once, then filter on the client so search is instant.
  const { data, error, loading } = useApi(() => api.listPosts({ page: 1, limit: 60 }), []);
  const posts = useMemo(() => data?.posts || [], [data]);
  const filters = usePostFilters(posts);

  const years = useMemo(() => {
    if (!posts.length) return null;
    const ys = posts.map((p) => new Date(p.date).getFullYear());
    const min = Math.min(...ys);
    const max = Math.max(...ys);
    return min === max ? `${min}` : `${min}–${max}`;
  }, [posts]);

  return (
    <div className="container archive">
      <header className="archive__head">
        <h1 className="archive__title">All Posts</h1>
        <p className="archive__subtitle">Every post I&rsquo;ve written, newest first.</p>

        <div className="archive__stats">
          <span>
            <i className="fa-solid fa-file-lines" /> <strong>{posts.length}</strong>{' '}
            post{posts.length === 1 ? '' : 's'}
          </span>
          <span>
            <i className="fa-solid fa-tags" /> <strong>{filters.tagCounts.length}</strong>{' '}
            tag{filters.tagCounts.length === 1 ? '' : 's'}
          </span>
          {years && (
            <span>
              <i className="fa-solid fa-calendar" /> <strong>{years}</strong>
            </span>
          )}
        </div>

        <PostFilterBar filters={filters} />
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

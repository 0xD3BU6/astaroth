import { useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import PostGrid from '../components/PostGrid.jsx';
import Pagination from '../components/Pagination.jsx';
import Spinner, { ErrorState } from '../components/Spinner.jsx';
import site from '../config/site.js';

export default function TagDetail() {
  const { tag } = useParams();
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;

  useEffect(() => {
    document.title = `#${tag} · ${site.name}`;
  }, [tag]);

  const { data, error, loading } = useApi(
    () => api.listPosts({ page, limit: 12, tag }),
    [tag, page]
  );

  return (
    <div className="container">
      <div className="page-heading">
        <h1>
          <i className="fa-solid fa-tags" style={{ color: 'var(--color-accent)' }} /> #{tag}
        </h1>
        <p>
          {data ? `${data.total} post${data.total === 1 ? '' : 's'}` : '…'} ·{' '}
          <Link to="/all">all posts</Link>
        </p>
      </div>
      {loading && <Spinner />}
      {error && <ErrorState message={error} />}
      {data && (
        <>
          <PostGrid posts={data.posts} />
          <Pagination
            page={data.page}
            pages={data.pages}
            onChange={(p) => setParams(p > 1 ? { page: String(p) } : {})}
          />
        </>
      )}
    </div>
  );
}

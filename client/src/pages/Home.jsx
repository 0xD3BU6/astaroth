import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import PostCard from '../components/PostCard.jsx';
import Spinner, { ErrorState } from '../components/Spinner.jsx';
import site from '../config/site.js';

/**
 * The home page shows exactly one post — the pinned one, or the newest if
 * nothing is pinned. Everything else lives on /all.
 */
export default function Home() {
  useEffect(() => {
    document.title = site.name;
  }, []);

  const { data, error, loading } = useApi(() => api.listPosts({ page: 1, limit: 1 }), []);
  const featured = data?.posts?.[0];

  return (
    <div className="home-stage">
      {loading && <Spinner />}
      {error && <ErrorState message={error} />}

      {featured && (
        <div className="featured-wrap">
          <PostCard post={featured} featured />
          <Link to="/all" className="featured-more">
            all {data.total} posts <i className="fas fa-arrow-right" />
          </Link>
        </div>
      )}

      {data && !featured && (
        <div className="empty-state">
          <p>nothing published yet.</p>
        </div>
      )}
    </div>
  );
}

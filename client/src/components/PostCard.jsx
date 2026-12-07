import { Link } from 'react-router-dom';
import TiltedCard from './TiltedCard.jsx';
import { useReveal } from '../hooks/useTilt.js';

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

const fmtViews = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n));

export default function PostCard({ post, featured = false }) {
  const [revealRef, visible] = useReveal();
  const primaryTag = post.tags[0] || 'journal';

  return (
    <TiltedCard
      className={[
        'post-card reveal',
        visible ? 'is-visible' : '',
        featured ? 'post-card--featured' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      rotateAmplitude={featured ? 8 : 11}
      scaleOnHover={featured ? 1.025 : 1.04}
      captionText={`${post.readTime} min · ${post.tags.slice(0, 2).join(' / ')}`}
      showTooltip
      ref={revealRef}
      data-tags={post.tags.join(',')}
    >
      {featured && (
        <div className="featured-card__topline" aria-hidden="true">
          <span className="featured-card__signal">
            <span className="featured-card__signal-dot" />
            selected entry
          </span>
          <span className="featured-card__index">01 / {String(post.tags.length).padStart(2, '0')}</span>
        </div>
      )}
      {post.pinned && (
        <span className="post-card__pin" title="pinned">
          <i className="fa-solid fa-bookmark" />
        </span>
      )}
      <span className="post-card__views">
        <i className="fa-solid fa-eye" /> {fmtViews(post.views)}
      </span>
      {/* diagonal holographic shine, swept on hover */}
      <span className="holo-sweep" aria-hidden="true" />

      <Link to={`/${post.slug}`} className="post-card__link">
        <div className="post-thumb-wrapper">
          <img
            src={post.thumbnail}
            alt={`thumbnail for ${post.title}`}
            className="post-thumb"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = '/thumbnails/default.svg';
            }}
          />
          {featured && (
            <>
              <span className="featured-card__image-vignette" aria-hidden="true" />
              <span className="featured-card__category">{primaryTag}</span>
              <span className="featured-card__open" aria-hidden="true">
                open entry <i className="fa-solid fa-arrow-up-right-from-square" />
              </span>
            </>
          )}
        </div>
        <div className="post-content">
          {featured && <span className="featured-card__kicker">latest transmission</span>}
          <h2>{post.title}</h2>
          <p className="post-excerpt">{post.excerpt}</p>
        </div>
      </Link>
      <div className="post-meta">
        <span className="post-date">
          {fmtDate(post.date)} · {post.readTime} min read
        </span>
        <div className="post-tags">
          {post.tags.map((tag) => (
            <Link key={tag} to={`/tags/${tag}`} className="badge">
              {tag}
            </Link>
          ))}
        </div>
      </div>
    </TiltedCard>
  );
}

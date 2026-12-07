import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useApi } from '../hooks/useApi.js';
import Markdown from '../components/Markdown.jsx';
import Spinner, { ErrorState } from '../components/Spinner.jsx';
import NotFound from './NotFound.jsx';
import site from '../config/site.js';

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

export default function Post() {
  const { slug } = useParams();
  const { data, error, loading } = useApi(() => api.getPost(slug), [slug]);
  const [views, setViews] = useState(null);
  const [copied, setCopied] = useState(false);
  const countedRef = useRef(null);

  // Count a view once per slug per mount.
  useEffect(() => {
    if (!data?.post || countedRef.current === slug) return;
    countedRef.current = slug;
    api.registerView(slug).then((r) => setViews(r.views)).catch(() => {});
  }, [data, slug]);

  useEffect(() => {
    if (data?.post) document.title = `${data.post.title} · ${site.name}`;
  }, [data]);

  if (loading) return <div className="container"><Spinner /></div>;
  if (error) return <NotFound />;
  if (!data) return <ErrorState />;

  const { post, prev, next } = data;
  const viewCount = views ?? post.views;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <>
      <ReadingProgress />
      <div className="post-layout">
        <article className="main-content">
          <header className="blog-hero">
            <img className="blog-hero__image" src={post.thumbnail} alt="" aria-hidden="true"
                 onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            <div className="blog-hero__content">
              <h1 className="blog-hero__title">{post.title}</h1>
              <div className="blog-meta-core">
                <span className="blog-meta-pill">
                  <i className="fa-solid fa-calendar" /> {fmtDate(post.date)}
                </span>
                <span className="blog-meta-pill">
                  <i className="fa-solid fa-clock" /> {post.readTime} min read
                </span>
                <span className="blog-meta-pill">
                  <i className="fa-solid fa-spell-check" /> {post.wordCount} words
                </span>
                <span className="blog-meta-pill">
                  <i className="fa-solid fa-eye" /> {viewCount} views
                </span>
                {post.category === 'project' && post.project?.stack && (
                  <span className="blog-meta-pill">
                    <i className="fa-solid fa-code-branch" /> {post.project.stack}
                    {post.project.status ? ` · ${post.project.status}` : ''}
                  </span>
                )}
                {post.project?.repo && (
                  <a
                    className="blog-meta-pill"
                    href={post.project.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="fa-brands fa-github" /> source
                  </a>
                )}
                <button className="blog-meta-pill" onClick={share}>
                  <i className="fa-solid fa-share-nodes" /> {copied ? 'copied!' : 'share'}
                </button>
              </div>
              {post.tags?.length > 0 && (
                <div className="post-tags" style={{ marginTop: '1rem' }}>
                  {post.tags.map((t) => (
                    <Link key={t} to={`/tags/${t}`} className="inline-badge">{t}</Link>
                  ))}
                </div>
              )}
              {post.abstract && <p className="hero-abstract">{post.abstract}</p>}
            </div>
          </header>

          <Markdown>{post.content}</Markdown>

          <nav className="post-nav" aria-label="Post navigation">
            {prev ? (
              <Link to={`/${prev.slug}`} className="post-nav__link post-nav__link--prev">
                <div className="post-nav__dir"><i className="fa fa-arrow-left" /> older</div>
                <div className="post-nav__title">{prev.title}</div>
              </Link>
            ) : <span />}
            {next ? (
              <Link to={`/${next.slug}`} className="post-nav__link post-nav__link--next">
                <div className="post-nav__dir">newer <i className="fas fa-arrow-right" /></div>
                <div className="post-nav__title">{next.title}</div>
              </Link>
            ) : <span />}
          </nav>
        </article>

        <aside className="toc-sidebar">
          <Toc toc={post.toc} />
        </aside>
      </div>
    </>
  );
}

function Toc({ toc }) {
  const [activeId, setActiveId] = useState(null);
  useEffect(() => {
    if (!toc?.length) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-80px 0px -70% 0px' }
    );
    toc.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [toc]);

  if (!toc?.length) return null;
  return (
    <>
      <div className="toc-title">contents</div>
      <ul className="toc-list">
        {toc.map((h) => (
          <li key={h.id} className={`toc-h${h.level}`}>
            <a href={`#${h.id}`} className={activeId === h.id ? 'active' : ''}>
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

function ReadingProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = null;

    const update = () => {
      frame = null;
      const article = document.querySelector('.main-content');
      if (!article) return;

      const articleTop = article.getBoundingClientRect().top + window.scrollY;
      const readableDistance = Math.max(1, article.offsetHeight - window.innerHeight);
      const read = (window.scrollY - articleTop) / readableDistance;
      setProgress(Math.min(1, Math.max(0, read)));
    };

    const scheduleUpdate = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    scheduleUpdate();

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  return createPortal(
    <div className="reading-progress-track" aria-hidden="true">
      <div className="reading-progress" style={{ transform: `scaleX(${progress})` }} />
    </div>,
    document.body
  );
}

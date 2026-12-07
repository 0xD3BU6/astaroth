import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAdminAuth } from '../../context/AdminAuth.jsx';
import Spinner, { ErrorState } from '../../components/Spinner.jsx';

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });

export default function AdminDashboard() {
  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState(null);
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState(null);
  const { logout } = useAdminAuth();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    setError(null);
    try {
      const [p, m] = await Promise.all([api.admin.listPosts(), api.admin.listMessages()]);
      setPosts(p.posts);
      setMessages(m.messages);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const removePost = async (slug) => {
    try {
      await api.admin.deletePost(slug);
      setPosts((list) => list.filter((p) => p.slug !== slug));
    } catch (err) {
      setError(err.message);
    }
  };

  const unread = messages?.filter((m) => !m.handled).length || 0;
  const drafts = posts?.filter((p) => !p.published).length || 0;

  return (
    <div className="admin-shell">
      <div className="admin-bar">
        <h1 className="admin-bar__title">
          <i className="fa-solid fa-pen-nib" /> admin
        </h1>
        <div className="admin-bar__actions">
          <button className="pill-btn" onClick={() => navigate('/admin/new')}>
            <i className="fa-solid fa-plus" /> new post
          </button>
          <Link className="pill-btn" to="/">
            <i className="fa-solid fa-eye" /> view site
          </Link>
          <button className="pill-btn" onClick={logout}>
            <i className="fa-solid fa-right-from-bracket" /> lock
          </button>
        </div>
      </div>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${tab === 'posts' ? 'active' : ''}`}
          onClick={() => setTab('posts')}
        >
          posts
          {posts && <span className="admin-tab__count">{posts.length}</span>}
        </button>
        <button
          className={`admin-tab ${tab === 'messages' ? 'active' : ''}`}
          onClick={() => setTab('messages')}
        >
          messages
          {unread > 0 && <span className="admin-tab__count">{unread}</span>}
        </button>
      </div>

      {error && <ErrorState message={error} />}

      {tab === 'posts' &&
        (!posts ? (
          <Spinner />
        ) : (
          <>
            <p className="muted" style={{ fontSize: '0.82rem' }}>
              {posts.length} posts · {drafts} draft{drafts === 1 ? '' : 's'}
            </p>
            <PostTable posts={posts} onDelete={removePost} />
          </>
        ))}

      {tab === 'messages' &&
        (!messages ? (
          <Spinner />
        ) : (
          <MessageList messages={messages} setMessages={setMessages} onError={setError} />
        ))}
    </div>
  );
}

function PostTable({ posts, onDelete }) {
  const [confirming, setConfirming] = useState(null);

  if (!posts.length) {
    return (
      <div className="empty-state">
        <p>no posts yet — write the first one.</p>
      </div>
    );
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>title</th>
            <th>status</th>
            <th>category</th>
            <th>date</th>
            <th>views</th>
            <th>words</th>
            <th style={{ textAlign: 'right' }}>actions</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((p) => (
            <tr key={p.id}>
              <td>
                <Link to={`/admin/edit/${p.slug}`} className="admin-table__title">
                  {p.pinned && <i className="fa-solid fa-bookmark" style={{ marginRight: 6, color: 'var(--color-accent)' }} />}
                  {p.title}
                </Link>
                <div className="admin-table__slug">/{p.slug}</div>
              </td>
              <td>
                <span className={`status-chip ${p.published ? 'status-chip--live' : 'status-chip--draft'}`}>
                  <i className={`fa-solid ${p.published ? 'fa-circle-check' : 'fa-pen'}`} />
                  {p.published ? 'live' : 'draft'}
                </span>
              </td>
              <td className="muted">{p.category}</td>
              <td className="muted">{fmtDate(p.date)}</td>
              <td className="muted">{p.views}</td>
              <td className="muted">{p.wordCount}</td>
              <td>
                <div className="admin-row-actions">
                  {confirming === p.slug ? (
                    <span className="confirm-inline">
                      delete?
                      <button className="icon-btn icon-btn--danger" onClick={() => onDelete(p.slug)} title="confirm delete">
                        <i className="fa-solid fa-check" />
                      </button>
                      <button className="icon-btn" onClick={() => setConfirming(null)} title="cancel">
                        <i className="fa-solid fa-xmark" />
                      </button>
                    </span>
                  ) : (
                    <>
                      <Link className="icon-btn" to={`/${p.slug}`} title="view" target="_blank">
                        <i className="fa-solid fa-arrow-up-right-from-square" />
                      </Link>
                      <Link className="icon-btn" to={`/admin/edit/${p.slug}`} title="edit">
                        <i className="fa-solid fa-pen" />
                      </Link>
                      <button
                        className="icon-btn icon-btn--danger"
                        onClick={() => setConfirming(p.slug)}
                        title="delete"
                      >
                        <i className="fa-solid fa-trash" />
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MessageList({ messages, setMessages, onError }) {
  const toggle = async (msg) => {
    try {
      await api.admin.updateMessage(msg.id, !msg.handled);
      setMessages((list) =>
        list.map((m) => (m.id === msg.id ? { ...m, handled: !m.handled } : m))
      );
    } catch (err) {
      onError(err.message);
    }
  };

  const remove = async (msg) => {
    try {
      await api.admin.deleteMessage(msg.id);
      setMessages((list) => list.filter((m) => m.id !== msg.id));
    } catch (err) {
      onError(err.message);
    }
  };

  if (!messages.length) {
    return (
      <div className="empty-state">
        <i className="fa-solid fa-inbox" style={{ fontSize: '1.6rem' }} />
        <p>no messages yet.</p>
      </div>
    );
  }

  return messages.map((m) => (
    <div key={m.id} className={`message-card ${m.handled ? 'is-handled' : ''}`}>
      <div className="message-card__head">
        <div>
          <div className="message-card__from">
            {m.name} · <a href={`mailto:${m.email}`}>{m.email}</a>
          </div>
          <div className="message-card__meta">{new Date(m.createdAt).toLocaleString()}</div>
        </div>
        <div className="message-card__actions">
          <button
            className="icon-btn"
            onClick={() => toggle(m)}
            title={m.handled ? 'mark unread' : 'mark handled'}
          >
            <i className={`fa-solid ${m.handled ? 'fa-rotate-left' : 'fa-check'}`} />
          </button>
          <button className="icon-btn icon-btn--danger" onClick={() => remove(m)} title="delete">
            <i className="fa-solid fa-trash" />
          </button>
        </div>
      </div>
      <div className="message-card__subject">{m.subject}</div>
      <p className="message-card__body">{m.body}</p>
    </div>
  ));
}

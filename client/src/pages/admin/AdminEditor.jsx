import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../api/client.js';
import Markdown from '../../components/Markdown.jsx';
import Spinner from '../../components/Spinner.jsx';

const slugify = (value) =>
  String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const BLANK = {
  title: '',
  slug: '',
  excerpt: '',
  abstract: '',
  content: '',
  thumbnail: '/thumbnails/default.svg',
  tags: [],
  category: 'post',
  date: new Date().toISOString().slice(0, 10),
  pinned: false,
  published: false,
  project: { repo: '', stack: '', status: '', shipped: null },
  ctf: { platform: '', difficulty: '', os: '', pwned: null },
};

export default function AdminEditor() {
  const { slug: routeSlug } = useParams();
  const isNew = !routeSlug;
  const navigate = useNavigate();

  const [form, setForm] = useState(BLANK);
  const [loading, setLoading] = useState(!isNew);
  const [status, setStatus] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [tagDraft, setTagDraft] = useState('');
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const textareaRef = useRef(null);

  useEffect(() => {
    document.title = isNew ? 'new post · admin' : `editing ${routeSlug} · admin`;
  }, [isNew, routeSlug]);

  // Load an existing post into the form.
  useEffect(() => {
    if (isNew) return;
    let alive = true;
    api.admin
      .getPost(routeSlug)
      .then(({ post }) => {
        if (!alive) return;
        setForm({
          ...BLANK,
          ...post,
          date: new Date(post.date).toISOString().slice(0, 10),
          project: post.project || BLANK.project,
          ctf: post.ctf || BLANK.ctf,
        });
      })
      .catch((err) => alive && setStatus({ kind: 'err', msg: err.message }))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [isNew, routeSlug]);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const setProject = (key) => (e) =>
    setForm((f) => ({ ...f, project: { ...f.project, [key]: e.target.value } }));

  const setCtf = (key) => (e) =>
    setForm((f) => ({ ...f, ctf: { ...f.ctf, [key]: e.target.value } }));

  // Auto-derive the slug from the title until the user edits it themselves.
  const onTitle = (e) => {
    const title = e.target.value;
    setForm((f) => ({ ...f, title, slug: slugTouched ? f.slug : slugify(title) }));
  };

  const addTag = (raw) => {
    const tag = slugify(raw);
    if (!tag) return;
    setForm((f) => (f.tags.includes(tag) ? f : { ...f, tags: [...f.tags, tag] }));
    setTagDraft('');
  };

  const removeTag = (tag) =>
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));

  /** Wrap or insert markdown around the current selection. */
  const surround = useCallback((before, after = before, placeholder = 'text') => {
    const el = textareaRef.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e, value } = el;
    const selected = value.slice(s, e) || placeholder;
    const next = `${value.slice(0, s)}${before}${selected}${after}${value.slice(e)}`;
    setForm((f) => ({ ...f, content: next }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + selected.length);
    });
  }, []);

  const save = async (e) => {
    e?.preventDefault();
    if (!form.title.trim()) {
      setStatus({ kind: 'err', msg: 'a title is required.' });
      return;
    }
    setStatus({ kind: 'busy', msg: 'saving…' });

    const payload = {
      ...form,
      slug: form.slug || slugify(form.title),
      date: new Date(form.date).toISOString(),
      project: form.category === 'project' ? form.project : undefined,
      ctf: form.category === 'ctf' ? form.ctf : undefined,
    };

    try {
      if (isNew) {
        const { post } = await api.admin.createPost(payload);
        setStatus({ kind: 'ok', msg: 'created.' });
        navigate(`/admin/edit/${post.slug}`, { replace: true });
      } else {
        await api.admin.updatePost(routeSlug, payload);
        setStatus({ kind: 'ok', msg: `saved at ${new Date().toLocaleTimeString()}` });
        // slug edits change the route
        if (payload.slug !== routeSlug) navigate(`/admin/edit/${payload.slug}`, { replace: true });
      }
    } catch (err) {
      setStatus({ kind: 'err', msg: err.message });
    }
  };

  // Ctrl/Cmd+S saves.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (loading) return <Spinner label="loading post…" />;

  return (
    <div className="admin-shell">
      <div className="admin-bar">
        <h1 className="admin-bar__title">
          <i className="fa-solid fa-pen-nib" />
          {isNew ? 'new post' : 'edit post'}
        </h1>
        <div className="admin-bar__actions">
          {status && (
            <span className={`editor-status editor-status--${status.kind}`}>{status.msg}</span>
          )}
          <Link className="pill-btn" to="/admin">
            <i className="fa fa-arrow-left" /> back
          </Link>
          <button className="pill-btn" onClick={save}>
            <i className="fa-solid fa-floppy-disk" /> save
          </button>
        </div>
      </div>

      <form className="editor-grid" onSubmit={save}>
        <div className="editor-main">
          <input
            className="title-input"
            type="text"
            placeholder="Post title"
            value={form.title}
            onChange={onTitle}
          />

          <div>
            <div className="editor-toolbar">
              <button type="button" onClick={() => surround('**')} title="bold">
                <i className="fa-solid fa-bold" />
              </button>
              <button type="button" onClick={() => surround('*')} title="italic">
                <i className="fa-solid fa-italic" />
              </button>
              <button type="button" onClick={() => surround('`')} title="inline code">
                <i className="fa-solid fa-code" />
              </button>
              <button type="button" onClick={() => surround('\n## ', '', 'Heading')} title="heading">
                H2
              </button>
              <button type="button" onClick={() => surround('\n> ', '', 'quote')} title="quote">
                <i className="fa-solid fa-quote-left" />
              </button>
              <button type="button" onClick={() => surround('\n- ', '', 'item')} title="list">
                <i className="fa-solid fa-list-ul" />
              </button>
              <button type="button" onClick={() => surround('[', '](https://)', 'link text')} title="link">
                <i className="fa-solid fa-link" />
              </button>
              <button
                type="button"
                onClick={() => surround('\n```\n', '\n```\n', 'code')}
                title="code block"
              >
                <i className="fa-solid fa-file-code" />
              </button>
              <span className="editor-toolbar__spacer" />
              <button type="button" onClick={() => setShowPreview((v) => !v)}>
                <i className={`fa-solid ${showPreview ? 'fa-pen' : 'fa-eye'}`} />{' '}
                {showPreview ? 'write' : 'preview'}
              </button>
            </div>

            {showPreview ? (
              <div className="editor-preview">
                <Markdown>{form.content || '*nothing to preview yet*'}</Markdown>
              </div>
            ) : (
              <textarea
                ref={textareaRef}
                className="markdown-input"
                placeholder="Write in markdown…"
                value={form.content}
                onChange={set('content')}
                spellCheck
              />
            )}
          </div>
        </div>

        <aside className="editor-side">
          <div className="editor-panel">
            <h3>publishing</h3>
            <div className="field field--row">
              <input
                id="published"
                type="checkbox"
                checked={form.published}
                onChange={set('published')}
              />
              <label htmlFor="published">published</label>
            </div>
            <div className="field field--row">
              <input id="pinned" type="checkbox" checked={form.pinned} onChange={set('pinned')} />
              <label htmlFor="pinned">pinned to top</label>
            </div>
            <div className="field">
              <label htmlFor="date">date</label>
              <input id="date" type="date" value={form.date} onChange={set('date')} />
            </div>
            <div className="field">
              <label htmlFor="category">category</label>
              <select id="category" value={form.category} onChange={set('category')}>
                <option value="post">post</option>
                <option value="project">project</option>
                <option value="ctf">ctf</option>
              </select>
            </div>
          </div>

          <div className="editor-panel">
            <h3>meta</h3>
            <div className="field">
              <label htmlFor="slug">slug</label>
              <input
                id="slug"
                type="text"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((f) => ({ ...f, slug: slugify(e.target.value) }));
                }}
              />
              <span className="field__hint">/{form.slug || 'auto-from-title'}</span>
            </div>
            <div className="field">
              <label htmlFor="excerpt">excerpt (card subtitle)</label>
              <input id="excerpt" type="text" value={form.excerpt} onChange={set('excerpt')} />
            </div>
            <div className="field">
              <label htmlFor="abstract">abstract (hero blurb)</label>
              <textarea id="abstract" rows={3} value={form.abstract} onChange={set('abstract')} />
            </div>
            <div className="field">
              <label htmlFor="tags">tags</label>
              <input
                id="tags"
                type="text"
                value={tagDraft}
                placeholder="type and press enter"
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addTag(tagDraft);
                  }
                }}
              />
              <div className="tag-input-row">
                {form.tags.map((t) => (
                  <span key={t} className="tag-pill">
                    {t}
                    <button type="button" onClick={() => removeTag(t)} aria-label={`remove ${t}`}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <div className="field">
              <label htmlFor="thumbnail">thumbnail url</label>
              <input id="thumbnail" type="text" value={form.thumbnail} onChange={set('thumbnail')} />
              {form.thumbnail && (
                <img
                  className="thumb-preview"
                  src={form.thumbnail}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.style.opacity = 0.25;
                  }}
                />
              )}
            </div>
          </div>

          {form.category === 'project' && (
            <div className="editor-panel">
              <h3>project details</h3>
              <div className="field">
                <label htmlFor="repo">repo url</label>
                <input id="repo" type="text" value={form.project.repo} onChange={setProject('repo')} />
              </div>
              <div className="field">
                <label htmlFor="stack">stack</label>
                <input
                  id="stack"
                  type="text"
                  placeholder="React · Express · Postgres"
                  value={form.project.stack}
                  onChange={setProject('stack')}
                />
              </div>
              <div className="field">
                <label htmlFor="pstatus">status</label>
                <input
                  id="pstatus"
                  type="text"
                  placeholder="live / maintained / archived"
                  value={form.project.status}
                  onChange={setProject('status')}
                />
              </div>
            </div>
          )}

          {form.category === 'ctf' && (
            <div className="editor-panel">
              <h3>machine details</h3>
              <div className="field">
                <label htmlFor="platform">platform</label>
                <input
                  id="platform"
                  type="text"
                  placeholder="Hack The Box / TryHackMe / picoCTF"
                  value={form.ctf.platform}
                  onChange={setCtf('platform')}
                />
              </div>
              <div className="field">
                <label htmlFor="difficulty">difficulty</label>
                <select id="difficulty" value={form.ctf.difficulty} onChange={setCtf('difficulty')}>
                  <option value="">—</option>
                  <option value="easy">easy</option>
                  <option value="medium">medium</option>
                  <option value="hard">hard</option>
                  <option value="insane">insane</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="ctfos">os</label>
                <select id="ctfos" value={form.ctf.os} onChange={setCtf('os')}>
                  <option value="">—</option>
                  <option value="linux">linux</option>
                  <option value="windows">windows</option>
                  <option value="other">other</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="pwned">date pwned</label>
                <input
                  id="pwned"
                  type="date"
                  value={form.ctf.pwned ? String(form.ctf.pwned).slice(0, 10) : ''}
                  onChange={setCtf('pwned')}
                />
                <span className="field__hint">leave empty if not rooted yet</span>
              </div>
            </div>
          )}

          <div className="editor-panel">
            <h3>stats</h3>
            <p className="muted" style={{ fontSize: '0.78rem', margin: 0 }}>
              {form.content.trim() ? form.content.trim().split(/\s+/).length : 0} words in the
              editor. Read time and the table of contents are computed server-side on save.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

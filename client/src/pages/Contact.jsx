import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client.js';
import site from '../config/site.js';

const EMPTY = { name: '', email: '', subject: '', body: '', website: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `contact · ${site.name}`;
  }, []);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus(null);
    try {
      await api.contact(form);
      setStatus({ ok: true, msg: 'message sent — thanks for writing in.' });
      setForm(EMPTY);
    } catch (err) {
      setStatus({ ok: false, msg: err.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container socials-page">
      <h1 id="my-socials" className="socials__heading">
        My socials
        <a href="#my-socials" className="anchor-heading" aria-label="permalink">
          <i className="fa fa-link" />
        </a>
      </h1>

      <p>
        You can reach me via email, although please note that I may be incredibly slow to
        respond:
      </p>

      <ul className="socials__emails">
        <li>
          <a href={`mailto:${site.email}`}>{site.email}</a>: For anything at all — work,
          corrections, or a good link.
        </li>
      </ul>

      <p>Find me or my platforms attached below (click the pretty pictures, chat):</p>

      {/* Displacement filter that gives the icons a wobbly, inked-by-hand edge.
          Two seeds so adjacent tiles don't wobble identically. */}
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          <filter id="sketchy-a">
            <feTurbulence type="fractalNoise" baseFrequency="0.038" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <filter id="sketchy-b">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="23" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      <div className="social-tiles">
        {site.socials.map((s) => (
          <a
            key={s.label}
            href={s.href}
            className="social-tile"
            style={{ '--tint': s.tint }}
            target={s.href.startsWith('mailto:') ? undefined : '_blank'}
            rel="noopener noreferrer"
            aria-label={s.label}
          >
            <span className="social-tile__face">
              <i className={s.icon} aria-hidden="true" />
            </span>
            <span className="social-tile__label">{s.label}</span>
          </a>
        ))}
      </div>

      <h2 className="socials__subheading">Or send a message here</h2>
      <form className="contact-form" onSubmit={submit}>
        <label>
          name
          <input type="text" value={form.name} onChange={update('name')} required maxLength={80} />
        </label>
        <label>
          email
          <input type="email" value={form.email} onChange={update('email')} required maxLength={160} />
        </label>
        <label>
          subject
          <input type="text" value={form.subject} onChange={update('subject')} maxLength={140} />
        </label>
        <label>
          message
          <textarea value={form.body} onChange={update('body')} required maxLength={5000} />
        </label>

        {/* Honeypot — hidden from humans, catches naive bots. */}
        <input
          className="honeypot"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={update('website')}
          aria-hidden="true"
        />

        {status && (
          <div className={`form-status ${status.ok ? 'form-status--ok' : 'form-status--err'}`}>
            {status.msg}
          </div>
        )}

        <button type="submit" className={`send-btn ${sending ? 'is-sending' : ''}`} disabled={sending}>
          <span className="send-btn__text">{sending ? 'sending' : 'send message'}</span>
          <span className="send-btn__icon" aria-hidden="true">
            <i className={`fa-solid ${sending ? 'fa-circle-notch fa-spin' : 'fa-paper-plane'}`} />
          </span>
        </button>
      </form>

      <nav className="page-nav" aria-label="Page navigation">
        <button className="page-nav__btn" onClick={() => navigate(-1)} aria-label="Go back">
          <i className="fa-solid fa-arrow-left" />
        </button>
        <Link className="page-nav__btn page-nav__btn--wide" to="/" aria-label="Home">
          <i className="fa-solid fa-house" />
        </Link>
      </nav>
    </div>
  );
}

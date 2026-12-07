import { useEffect, useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import site from '../config/site.js';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [silly, setSilly] = useState(false);
  const clicks = useRef(0);
  const resetTimer = useRef(null);

  // Click the logo five times in a row for a spin.
  const onLogoClick = () => {
    setOpen(false);
    clicks.current += 1;
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => {
      clicks.current = 0;
    }, 1200);
    if (clicks.current >= 5) {
      clicks.current = 0;
      setSilly(true);
      setTimeout(() => setSilly(false), 1200);
    }
  };

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  return (
    <header className="site-header">
      <div className="header-container">
        <div className="header-left">
          <Link
            to="/"
            className={`site-logo ${silly ? 'is-silly' : ''}`}
            onClick={onLogoClick}
          >
            <span className="site-logo__swap">
              <span className="site-logo__label">{site.name}</span>
              <span className="site-logo__hover-label" aria-hidden="true">{site.logoHover}</span>
            </span>
          </Link>
          <div className="header-left__actions">
            <NavLink to="/stats" className="header-icon-btn" aria-label="site stats">
              <i className="fa-solid fa-chart-bar" aria-hidden="true" />
            </NavLink>
            <NavLink to="/all" className="header-icon-btn" aria-label="all posts">
              <i className="fa-solid fa-circle-nodes" aria-hidden="true" />
            </NavLink>
          </div>
        </div>

        {/* static status line — no marquee */}
        <div className="header-status">
          <span className="header-status__sep" aria-hidden="true">◈</span>
          <span className="header-status__text">
            <i className="fa-solid fa-code" aria-hidden="true" /> {site.ticker}
          </span>
          <span className="header-status__sep" aria-hidden="true">◈</span>
        </div>

        <button
          className="menu-toggle"
          aria-label="Toggle navigation"
          onClick={() => setOpen((v) => !v)}
        >
          <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-bars'}`} />
        </button>

        <nav className={`site-nav ${open ? 'open' : ''}`}>
          <ul>
            {site.nav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  aria-label={item.label}
                >
                  <span className="nav-icon">
                    <i className={`fa-solid ${item.icon}`} />
                  </span>
                  <span className="nav-text">{item.tip || item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import site from '../config/site.js';

export default function About() {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = `about · ${site.name}`;
  }, []);

  return (
    <div className="container about-page">
      <header className="about__head">
        <span className="about__kicker">about</span>
        <h1 className="about__title">Astaroth</h1>
        <p className="about__lede">
          A little corner of the internet where curiosity gets to run wild.
        </p>
      </header>

      <div className="about__body">
        <p>
          I&rsquo;m a security researcher and builder who spends most of my time somewhere
          between code, systems, the internet, and the things hiding underneath it. I like
          taking things apart&mdash;not always because they&rsquo;re broken, but because I want
          to understand why they work.
        </p>

        <p>
          This site is where I write about the things I&rsquo;m learning, building, breaking,
          and occasionally fixing: security research, software, infrastructure, databases,
          strange technical problems, experiments, and whatever else catches my attention.
        </p>

        <p className="about__plain">
          No polished corporate playbook. No pretending to know everything.
        </p>

        <blockquote className="about__quote">Just notes from the rabbit hole.</blockquote>

        <p>
          Some posts will be technical. Some will be random. Some might start with
          &ldquo;this should be easy&rdquo; and end three hours later with seventeen terminal
          windows open.
        </p>

        <div className="about__creed">
          <span>Astaroth is the logbook.</span>
          <span>The internet is the playground.</span>
          <span>Curiosity is the excuse.</span>
        </div>

        <p className="about__sign">
          &mdash; Shivaay
        </p>
      </div>

      <div className="about__links">
        <Link to="/all" className="about__link">
          <i className="fa-solid fa-book" />
          <span>
            <strong>Read the posts</strong>
            everything published so far
          </span>
        </Link>
        <Link to="/ctf" className="about__link">
          <i className="fa-solid fa-flag" />
          <span>
            <strong>CTF writeups</strong>
            machines, methodically
          </span>
        </Link>
        <Link to="/contact" className="about__link">
          <i className="fa-solid fa-envelope" />
          <span>
            <strong>Get in touch</strong>
            {site.email}
          </span>
        </Link>
      </div>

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

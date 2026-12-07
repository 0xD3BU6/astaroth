/**
 * Single source of truth for site identity. Change the name/tagline/socials
 * here and it updates the header, footer, page titles and about page.
 */
export const site = {
  name: 'astaroth.wtf',
  version: 'v1.0.0',
  logoHover: 'great duke of hell',
  tagline: 'Notes on software, tools, and the craft of building things',
  ticker: 'now writing about postgres, react, and small sharp tools',
  footerOwner: 'astaroth',

  // `tip` overrides the hover tooltip; `label` is still used for a11y + mobile menu
  nav: [
    { to: '/', icon: 'fa-house', label: 'home', tip: 'great duke of hell', end: true },
    { to: '/all', icon: 'fa-book', label: 'all posts' },
    { to: '/projects', icon: 'fa-code-branch', label: 'projects' },
    { to: '/ctf', icon: 'fa-flag', label: 'ctf' },
    { to: '/search', icon: 'fa-magnifying-glass', label: 'search' },
    { to: '/about', icon: 'fa-user', label: 'about' },
    { to: '/contact', icon: 'fa-envelope', label: 'contact' },
  ],

  email: 'owner@astaroth.wtf',

  // `tint` drives the tile colour on the contact page
  socials: [
    {
      href: 'https://github.com/0xD3BU6',
      icon: 'fa-brands fa-github',
      label: 'GitHub',
      tint: '#c4a7e7',
    },
    {
      href: 'https://x.com/0xshivaay',
      icon: 'fa-brands fa-x-twitter',
      label: 'X',
      tint: '#9ccfd8',
    },
    {
      href: 'https://www.linkedin.com/in/nullxshivaay/',
      icon: 'fa-brands fa-linkedin-in',
      label: 'LinkedIn',
      tint: '#3e8fb0',
    },
    {
      href: 'mailto:owner@astaroth.wtf',
      icon: 'fa-solid fa-envelope',
      label: 'Email',
      tint: '#ea9d34',
    },
  ],
};

export default site;

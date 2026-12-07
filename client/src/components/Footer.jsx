export default function Footer() {
  const year = new Date().getFullYear();
  return (
    // the rule comes from .site-footer's border-top — no <hr> as well,
    // or the footer draws two lines
    <footer className="site-footer">
      <div>© astaroth ({year}), all rights reserved.</div>
    </footer>
  );
}

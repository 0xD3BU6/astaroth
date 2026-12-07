export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="pill-btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <i className="fa fa-arrow-left" /> prev
      </button>
      <span className="pagination__info">
        page {page} / {pages}
      </span>
      <button className="pill-btn" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        next <i className="fas fa-arrow-right" />
      </button>
    </nav>
  );
}

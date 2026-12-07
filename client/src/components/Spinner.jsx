export default function Spinner({ label = 'loading…' }) {
  return (
    <div className="loading">
      <div className="spinner" />
      <div>{label}</div>
    </div>
  );
}

export function ErrorState({ message }) {
  return (
    <div className="empty-state">
      <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '1.6rem' }} />
      <p>{message || 'something went wrong.'}</p>
    </div>
  );
}

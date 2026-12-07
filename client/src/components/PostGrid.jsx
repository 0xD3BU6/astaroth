import PostCard from './PostCard.jsx';

export default function PostGrid({ posts }) {
  if (!posts?.length) {
    return (
      <div className="empty-state">
        <i className="fa-solid fa-feather" style={{ fontSize: '1.6rem' }} />
        <p>no posts here yet.</p>
      </div>
    );
  }
  return (
    <div className="post-grid" data-count={posts.length}>
      {posts.map((post) => (
        <PostCard key={post.id || post.slug} post={post} />
      ))}
    </div>
  );
}

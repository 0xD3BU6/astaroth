import { useMemo, useState } from 'react';

export const SORTS = [
  { key: 'date', label: 'newest' },
  { key: 'oldest', label: 'oldest' },
  { key: 'views', label: 'most read' },
  { key: 'title', label: 'a–z' },
];

/**
 * Client-side search / tag filtering / sorting over an already-fetched list of
 * posts. Shared by the archive, projects and CTF pages so all three behave the
 * same way and filtering stays instant (no round trip per keystroke).
 */
export function usePostFilters(posts, { initialSort = 'date' } = {}) {
  const [query, setQuery] = useState('');
  const [activeTags, setActiveTags] = useState([]);
  const [sort, setSort] = useState(initialSort);

  const tagCounts = useMemo(() => {
    const counts = new Map();
    for (const p of posts) for (const t of p.tags) counts.set(t, (counts.get(t) || 0) + 1);
    return [...counts.entries()]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = posts.filter((p) => {
      const hitsQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        (p.excerpt || '').toLowerCase().includes(q) ||
        p.tags.some((t) => t.includes(q));
      const hitsTags = !activeTags.length || activeTags.every((t) => p.tags.includes(t));
      return hitsQuery && hitsTags;
    });

    const out = [...list];
    if (sort === 'date') out.sort((a, b) => new Date(b.date) - new Date(a.date));
    if (sort === 'oldest') out.sort((a, b) => new Date(a.date) - new Date(b.date));
    if (sort === 'views') out.sort((a, b) => b.views - a.views);
    if (sort === 'title') out.sort((a, b) => a.title.localeCompare(b.title));
    return out;
  }, [posts, query, activeTags, sort]);

  const toggleTag = (tag) =>
    setActiveTags((list) => (list.includes(tag) ? list.filter((t) => t !== tag) : [...list, tag]));

  const reset = () => {
    setQuery('');
    setActiveTags([]);
  };

  return {
    query,
    setQuery,
    activeTags,
    toggleTag,
    sort,
    setSort,
    tagCounts,
    filtered,
    reset,
    isFiltering: Boolean(query.trim() || activeTags.length),
  };
}

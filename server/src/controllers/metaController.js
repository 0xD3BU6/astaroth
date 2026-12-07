import { Prisma } from '@prisma/client';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../middleware/errors.js';
import { toCard } from '../utils/post.js';

/** GET /api/tags — tag cloud plus co-occurrence edges for the knowledge map. */
export const listTags = asyncHandler(async (req, res) => {
  // Per-tag aggregates via unnest (Postgres array idiom).
  const tags = await prisma.$queryRaw`
    SELECT unnest(tags) AS tag,
           COUNT(*)::int AS count,
           MAX(date) AS latest,
           SUM(views)::int AS views
    FROM "Post"
    WHERE published = true
    GROUP BY tag
    ORDER BY count DESC, tag ASC
  `;

  // Co-occurrence edges: computed in JS from posts with 2+ tags.
  const multi = await prisma.post.findMany({
    where: { published: true, tags: { isEmpty: false } },
    select: { tags: true },
  });

  const edgeCounts = new Map();
  for (const doc of multi) {
    const sorted = [...new Set(doc.tags)].sort();
    for (let i = 0; i < sorted.length; i += 1) {
      for (let j = i + 1; j < sorted.length; j += 1) {
        const key = `${sorted[i]}|${sorted[j]}`;
        edgeCounts.set(key, (edgeCounts.get(key) || 0) + 1);
      }
    }
  }
  const edges = [...edgeCounts.entries()].map(([key, weight]) => {
    const [source, target] = key.split('|');
    return { source, target, weight };
  });

  res.json({ tags, edges, total: tags.length });
});

/** GET /api/search?q= — Postgres full-text search with an ILIKE fallback. */
export const search = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.json({ query: q, results: [], total: 0 });
  const limit = Math.min(Number.parseInt(req.query.limit, 10) || 25, 50);

  const document = Prisma.sql`
    to_tsvector('english',
      coalesce(title,'') || ' ' || coalesce(excerpt,'') || ' ' ||
      coalesce(content,'') || ' ' || array_to_string(tags, ' '))`;

  let rows = await prisma.$queryRaw`
    SELECT *, ts_rank(${document}, websearch_to_tsquery('english', ${q})) AS rank
    FROM "Post"
    WHERE published = true
      AND ${document} @@ websearch_to_tsquery('english', ${q})
    ORDER BY rank DESC
    LIMIT ${limit}
  `;

  // Fallback for partial words / punctuation the tsquery misses.
  if (!rows.length) {
    const like = `%${q}%`;
    rows = await prisma.$queryRaw`
      SELECT * FROM "Post"
      WHERE published = true
        AND (title ILIKE ${like}
          OR excerpt ILIKE ${like}
          OR content ILIKE ${like}
          OR array_to_string(tags, ' ') ILIKE ${like})
      ORDER BY date DESC
      LIMIT ${limit}
    `;
  }

  const results = rows.map((row) => ({
    ...toCard(row),
    snippet: buildSnippet(row.content, q),
  }));

  res.json({ query: q, results, total: results.length });
});

function buildSnippet(content = '', query = '', radius = 110) {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const idx = plain.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return plain.slice(0, radius * 2).trim();
  const start = Math.max(0, idx - radius);
  const end = Math.min(plain.length, idx + query.length + radius);
  return `${start > 0 ? '…' : ''}${plain.slice(start, end).trim()}${end < plain.length ? '…' : ''}`;
}

/** GET /api/stats — powers the /stats dashboard. */
export const stats = asyncHandler(async (req, res) => {
  const [agg, byCategoryRaw, byYear, topPosts, topTags] = await Promise.all([
    prisma.post.aggregate({
      where: { published: true },
      _count: true,
      _sum: { wordCount: true, views: true, readTime: true },
      _min: { date: true },
      _max: { date: true },
    }),
    prisma.post.groupBy({
      by: ['category'],
      where: { published: true },
      _count: true,
    }),
    prisma.$queryRaw`
      SELECT EXTRACT(YEAR FROM date)::int AS year,
             COUNT(*)::int AS count,
             SUM("wordCount")::int AS words
      FROM "Post"
      WHERE published = true
      GROUP BY year
      ORDER BY year ASC
    `,
    prisma.post.findMany({
      where: { published: true },
      select: { title: true, slug: true, views: true, readTime: true },
      orderBy: { views: 'desc' },
      take: 5,
    }),
    prisma.$queryRaw`
      SELECT unnest(tags) AS tag, COUNT(*)::int AS count
      FROM "Post"
      WHERE published = true
      GROUP BY tag
      ORDER BY count DESC
      LIMIT 8
    `,
  ]);

  res.json({
    totals: {
      posts: agg._count || 0,
      words: agg._sum.wordCount || 0,
      views: agg._sum.views || 0,
      minutes: agg._sum.readTime || 0,
      firstPost: agg._min.date,
      lastPost: agg._max.date,
    },
    byCategory: byCategoryRaw.map((c) => ({ category: c.category, count: c._count })),
    byYear,
    topPosts,
    topTags,
    generatedAt: new Date(),
  });
});

/** POST /api/contact — stores a message instead of emailing it. */
export const submitMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, body, website } = req.body;
  // Honeypot: bots fill hidden fields, humans never see them.
  if (website) return res.status(202).json({ ok: true });

  if (!name || !email || !body) {
    res.status(400);
    throw new Error('name, email and body are required');
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    res.status(400);
    throw new Error('that email address does not look valid');
  }

  const message = await prisma.message.create({
    data: { name, email, subject: subject || 'no subject', body },
    select: { id: true, createdAt: true },
  });
  res.status(201).json({ ok: true, id: message.id, createdAt: message.createdAt });
});

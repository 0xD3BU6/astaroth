import { prisma } from '../config/db.js';
import { asyncHandler } from '../middleware/errors.js';
import { extractHeadings } from '../utils/text.js';
import { toCard, toFull, normalisePost, CARD_SELECT } from '../utils/post.js';

const clamp = (value, min, max, fallback) => {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(Math.max(n, min), max);
};

const SORTS = {
  date: [{ pinned: 'desc' }, { date: 'desc' }],
  oldest: [{ date: 'asc' }],
  views: [{ views: 'desc' }, { date: 'desc' }],
  title: [{ title: 'asc' }],
};

/** GET /api/posts — paginated, filterable listing used by home / all / projects / tag pages. */
export const listPosts = asyncHandler(async (req, res) => {
  const page = clamp(req.query.page, 1, 10_000, 1);
  const limit = clamp(req.query.limit, 1, 60, 9);
  const { tag, category, q, sort = 'date' } = req.query;

  const where = { published: true };
  if (tag) where.tags = { has: String(tag).toLowerCase() };
  if (category) where.category = category;
  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { excerpt: { contains: q, mode: 'insensitive' } },
      { content: { contains: q, mode: 'insensitive' } },
      { tags: { has: String(q).toLowerCase() } },
    ];
  }

  const [rows, total] = await Promise.all([
    prisma.post.findMany({
      where,
      select: CARD_SELECT,
      orderBy: SORTS[sort] || SORTS.date,
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.post.count({ where }),
  ]);

  res.json({
    posts: rows.map(toCard),
    page,
    limit,
    total,
    pages: Math.max(1, Math.ceil(total / limit)),
    hasPrev: page > 1,
    hasNext: page * limit < total,
  });
});

/** GET /api/posts/:slug — full post plus TOC and neighbours. */
export const getPost = asyncHandler(async (req, res) => {
  const slug = req.params.slug.toLowerCase();
  const post = await prisma.post.findFirst({ where: { slug, published: true } });
  if (!post) {
    res.status(404);
    throw new Error(`no post with slug "${req.params.slug}"`);
  }

  const [prev, next, related] = await Promise.all([
    prisma.post.findFirst({
      where: { published: true, date: { lt: post.date } },
      orderBy: { date: 'desc' },
      select: { title: true, slug: true },
    }),
    prisma.post.findFirst({
      where: { published: true, date: { gt: post.date } },
      orderBy: { date: 'asc' },
      select: { title: true, slug: true },
    }),
    prisma.post.findMany({
      where: {
        published: true,
        id: { not: post.id },
        tags: { hasSome: post.tags },
      },
      select: CARD_SELECT,
      orderBy: { date: 'desc' },
      take: 3,
    }),
  ]);

  res.json({
    post: { ...toFull(post), toc: extractHeadings(post.content) },
    prev: prev || null,
    next: next || null,
    related: related.map(toCard),
  });
});

/** POST /api/posts/:slug/view — server-authoritative counter (replaces Firebase). */
export const registerView = asyncHandler(async (req, res) => {
  const slug = req.params.slug.toLowerCase();
  try {
    const post = await prisma.post.update({
      where: { slug },
      data: { views: { increment: 1 } },
      select: { slug: true, views: true },
    });
    res.json({ slug: post.slug, views: post.views });
  } catch (err) {
    if (err.code === 'P2025') {
      res.status(404);
      throw new Error('unknown post');
    }
    throw err;
  }
});

export const createPost = asyncHandler(async (req, res) => {
  const data = normalisePost(req.body);
  const post = await prisma.post.create({ data });
  res.status(201).json({ post: toFull(post) });
});

export const updatePost = asyncHandler(async (req, res) => {
  const slug = req.params.slug.toLowerCase();
  const data = normalisePost(req.body);
  try {
    const post = await prisma.post.update({ where: { slug }, data });
    res.json({ post: toFull(post) });
  } catch (err) {
    if (err.code === 'P2025') {
      res.status(404);
      throw new Error('unknown post');
    }
    throw err;
  }
});

export const deletePost = asyncHandler(async (req, res) => {
  const slug = req.params.slug.toLowerCase();
  try {
    const post = await prisma.post.delete({ where: { slug }, select: { slug: true } });
    res.json({ deleted: post.slug });
  } catch (err) {
    if (err.code === 'P2025') {
      res.status(404);
      throw new Error('unknown post');
    }
    throw err;
  }
});

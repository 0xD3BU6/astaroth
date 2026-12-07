import { prisma } from '../config/db.js';
import { asyncHandler } from '../middleware/errors.js';
import { toFull } from '../utils/post.js';

/**
 * Admin-only reads. Everything here is behind requireAdmin, so unlike the public
 * endpoints these include drafts (published: false).
 */

/** GET /api/admin/verify — used by the login screen to check a key. */
export const verify = asyncHandler(async (req, res) => {
  const [posts, drafts, messages] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { published: false } }),
    prisma.message.count({ where: { handled: false } }),
  ]);
  res.json({ ok: true, posts, drafts, unreadMessages: messages });
});

/** GET /api/admin/posts — every post, drafts included. */
export const listAllPosts = asyncHandler(async (req, res) => {
  const posts = await prisma.post.findMany({
    orderBy: [{ date: 'desc' }],
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      category: true,
      tags: true,
      date: true,
      pinned: true,
      published: true,
      views: true,
      readTime: true,
      wordCount: true,
      updatedAt: true,
    },
  });
  res.json({ posts, total: posts.length });
});

/** GET /api/admin/posts/:slug — full record for the editor, drafts included. */
export const getAnyPost = asyncHandler(async (req, res) => {
  const post = await prisma.post.findUnique({ where: { slug: req.params.slug.toLowerCase() } });
  if (!post) {
    res.status(404);
    throw new Error('unknown post');
  }
  res.json({ post: toFull(post) });
});

/** GET /api/admin/messages — contact form submissions. */
export const listMessages = asyncHandler(async (req, res) => {
  const messages = await prisma.message.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ messages, total: messages.length });
});

/** PATCH /api/admin/messages/:id — flip the handled flag. */
export const updateMessage = asyncHandler(async (req, res) => {
  try {
    const message = await prisma.message.update({
      where: { id: req.params.id },
      data: { handled: Boolean(req.body.handled) },
    });
    res.json({ message });
  } catch (err) {
    if (err.code === 'P2025') {
      res.status(404);
      throw new Error('unknown message');
    }
    throw err;
  }
});

/** DELETE /api/admin/messages/:id */
export const deleteMessage = asyncHandler(async (req, res) => {
  try {
    await prisma.message.delete({ where: { id: req.params.id } });
    res.json({ deleted: req.params.id });
  } catch (err) {
    if (err.code === 'P2025') {
      res.status(404);
      throw new Error('unknown message');
    }
    throw err;
  }
});

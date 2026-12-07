import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  listPosts, getPost, registerView, createPost, updatePost, deletePost,
} from '../controllers/postController.js';
import { listTags, search, stats, submitMessage } from '../controllers/metaController.js';
import {
  verify, listAllPosts, getAnyPost, listMessages, updateMessage, deleteMessage,
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/errors.js';

const router = Router();

const viewLimiter = rateLimit({ windowMs: 60_000, max: 30, standardHeaders: true, legacyHeaders: false });
const contactLimiter = rateLimit({ windowMs: 15 * 60_000, max: 5, standardHeaders: true, legacyHeaders: false });
// Slows down brute-forcing the admin key.
const adminLimiter = rateLimit({ windowMs: 15 * 60_000, max: 100, standardHeaders: true, legacyHeaders: false });

router.get('/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

// --- public ---------------------------------------------------------------
router.get('/posts', listPosts);
router.get('/posts/:slug', getPost);
router.post('/posts/:slug/view', viewLimiter, registerView);
router.get('/tags', listTags);
router.get('/search', search);
router.get('/stats', stats);
router.post('/contact', contactLimiter, submitMessage);

// --- admin (all gated by the x-admin-key header) --------------------------
router.use('/admin', adminLimiter, requireAdmin);
router.get('/admin/verify', verify);
router.get('/admin/posts', listAllPosts);
router.get('/admin/posts/:slug', getAnyPost);
router.get('/admin/messages', listMessages);
router.patch('/admin/messages/:id', updateMessage);
router.delete('/admin/messages/:id', deleteMessage);

// write operations on posts
router.post('/posts', adminLimiter, requireAdmin, createPost);
router.put('/posts/:slug', adminLimiter, requireAdmin, updatePost);
router.delete('/posts/:slug', adminLimiter, requireAdmin, deletePost);

export default router;

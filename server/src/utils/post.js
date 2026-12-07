import { toSlug, contentStats } from './text.js';

/**
 * Normalise an incoming post payload: derive the slug, dedupe/lowercase tags,
 * compute read time + word count, and flatten a nested `project` object into
 * columns.
 */
export function normalisePost(input = {}) {
  const data = { ...input };

  if (!data.slug && data.title) data.slug = toSlug(data.title);
  if (data.slug) data.slug = String(data.slug).toLowerCase();

  if (Array.isArray(data.tags)) {
    data.tags = [...new Set(data.tags.map((t) => String(t).toLowerCase().trim()).filter(Boolean))];
  }

  if (typeof data.content === 'string') {
    const { wordCount, readTime } = contentStats(data.content);
    data.wordCount = wordCount;
    data.readTime = readTime;
  }

  if (!data.excerpt && data.abstract) data.excerpt = data.abstract;
  if (data.date) data.date = new Date(data.date);

  // Flatten { project: { repo, stack, status, shipped } } -> columns.
  if (data.project) {
    data.projectRepo = data.project.repo ?? null;
    data.projectStack = data.project.stack ?? null;
    data.projectStatus = data.project.status ?? null;
    data.projectShipped = data.project.shipped ? new Date(data.project.shipped) : null;
    delete data.project;
  }

  // Flatten { ctf: { platform, difficulty, os, pwned } } -> columns.
  if (data.ctf) {
    data.ctfPlatform = data.ctf.platform ?? null;
    data.ctfDifficulty = data.ctf.difficulty ?? null;
    data.ctfOs = data.ctf.os ?? null;
    data.ctfPwned = data.ctf.pwned ? new Date(data.ctf.pwned) : null;
    delete data.ctf;
  }

  return data;
}

const projectObject = (p) => ({
  repo: p.projectRepo || '',
  stack: p.projectStack || '',
  status: p.projectStatus || '',
  shipped: p.projectShipped || null,
});

const ctfObject = (p) => ({
  platform: p.ctfPlatform || '',
  difficulty: p.ctfDifficulty || '',
  os: p.ctfOs || '',
  pwned: p.ctfPwned || null,
});

/** Listing payload — never ships the full markdown body. */
export function toCard(p) {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    thumbnail: p.thumbnail,
    tags: p.tags,
    category: p.category,
    date: p.date,
    pinned: p.pinned,
    views: p.views,
    readTime: p.readTime,
    wordCount: p.wordCount,
    project: projectObject(p),
    ctf: ctfObject(p),
  };
}

/** Full post payload with the nested project/ctf objects restored. */
export function toFull(p) {
  const {
    projectRepo, projectStack, projectStatus, projectShipped,
    ctfPlatform, ctfDifficulty, ctfOs, ctfPwned,
    ...rest
  } = p;
  return { ...rest, project: projectObject(p), ctf: ctfObject(p) };
}

/** Columns to select for card/listing queries (everything except the body). */
export const CARD_SELECT = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  thumbnail: true,
  tags: true,
  category: true,
  date: true,
  pinned: true,
  views: true,
  readTime: true,
  wordCount: true,
  projectRepo: true,
  projectStack: true,
  projectStatus: true,
  projectShipped: true,
  ctfPlatform: true,
  ctfDifficulty: true,
  ctfOs: true,
  ctfPwned: true,
};

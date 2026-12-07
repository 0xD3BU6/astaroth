import slugify from 'slugify';
import readingTime from 'reading-time';

export const toSlug = (value) =>
  slugify(String(value || ''), { lower: true, strict: true, trim: true });

/** Strip markdown/HTML so word counts and excerpts describe prose, not syntax. */
export function stripMarkdown(markdown = '') {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s{0,3}[#>*-]+\s*/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function contentStats(markdown = '') {
  const plain = stripMarkdown(markdown);
  const stats = readingTime(plain);
  return {
    wordCount: plain ? plain.split(' ').filter(Boolean).length : 0,
    readTime: Math.max(1, Math.round(stats.minutes)),
  };
}

/** Headings become the table of contents on the post page. */
export function extractHeadings(markdown = '') {
  const headings = [];
  const fenced = markdown.replace(/```[\s\S]*?```/g, '');
  const re = /^(#{1,3})\s+(.+?)\s*$/gm;
  let match;
  while ((match = re.exec(fenced)) !== null) {
    const text = match[2].replace(/[*_`]/g, '').trim();
    headings.push({ level: match[1].length, text, id: toSlug(text) });
  }
  return headings;
}

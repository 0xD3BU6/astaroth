import { useMemo } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

/** Slugify heading text the same way the server does, so TOC anchors line up. */
const slug = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');

const renderer = new marked.Renderer();
renderer.heading = function heading({ tokens, depth }) {
  const text = this.parser.parseInline(tokens);
  const id = slug(text.replace(/<[^>]+>/g, ''));
  return `<h${depth} id="${id}">${text}<a href="#${id}" class="anchor-heading" aria-label="permalink"><i class="fa fa-link"></i></a></h${depth}>`;
};

marked.setOptions({ renderer, gfm: true, breaks: false });

export default function Markdown({ children }) {
  const html = useMemo(() => {
    const raw = marked.parse(children || '');
    return DOMPurify.sanitize(raw, { ADD_ATTR: ['target', 'rel'] });
  }, [children]);

  return <div className="post-body" dangerouslySetInnerHTML={{ __html: html }} />;
}

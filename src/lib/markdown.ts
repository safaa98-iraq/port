import 'server-only';
import { Marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { slugify } from './text';
import { BASE_PATH } from './types';

const local = (u: string) => (u && u.startsWith('/') && !u.startsWith('//') ? BASE_PATH + u : u);

export type Heading = { id: string; text: string; level: number };

const VIDEO_RE = /\.(mp4|webm|mov)(\?.*)?$/i;

export function renderMarkdown(md: string, site: string) {
  const headings: Heading[] = [];
  const used = new Set<string>();
  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const text = html.replace(/<[^>]+>/g, '');
        let id = slugify(text) || `h-${headings.length + 1}`;
        while (used.has(id)) id += '-2';
        used.add(id);
        if (depth === 2 || depth === 3) headings.push({ id, text, level: depth });
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      image({ href: rawHref, title, text }) {
        const href = local(rawHref);
        if (VIDEO_RE.test(href || '')) {
          return `<figure class="md-video"><video src="${href}" controls preload="metadata" playsinline></video>${
            text ? `<figcaption>${text}</figcaption>` : ''
          }</figure>`;
        }
        return `<figure><img src="${href}" alt="${text || ''}" loading="lazy" decoding="async"${
          title ? ` title="${title}"` : ''
        }>${title ? `<figcaption>${title}</figcaption>` : ''}</figure>`;
      },
      link({ href: rawHref, title, tokens }) {
        const href = local(rawHref);
        const inner = this.parser.parseInline(tokens);
        const external = /^https?:\/\//i.test(href) && !href.startsWith(site);
        return `<a href="${href}"${title ? ` title="${title}"` : ''}${
          external ? ' target="_blank" rel="noopener noreferrer"' : ''
        }>${inner}</a>`;
      },
    },
  });
  const raw = marked.parse(md || '', { async: false }) as string;
  const html = sanitizeHtml(raw, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'figure', 'figcaption', 'video', 'h1', 'h2', 'del']),
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'loading', 'decoding', 'width', 'height'],
      video: ['src', 'controls', 'preload', 'playsinline', 'poster'],
      '*': ['id'],
      th: ['align'],
      td: ['align'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  });
  return { html, headings };
}

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Makes every link to another website open in a new tab. It runs on the finished pages, so it covers
// templates, written pages and school lists, and any page added later. Links within the site are left alone.
const NOTE = 'new-tab-note';

export function openInNewTab(html, host) {
  let changed = false;
  // Scripts are skipped so data inside them is never rewritten.
  const parts = html.split(/(<script\b[\s\S]*?<\/script>)/i).map((part) => (/^<script\b/i.test(part) ? part : part.replace(/<a\b[^>]*>/gi, (tag) => {
    const url = tag.match(/\shref="(https?:\/\/[^"]+)"/i)?.[1];
    if (!url || new URL(url).hostname.replace(/^www\./, '') === host) return tag;
    changed = true;
    const rel = new Set([...(tag.match(/\srel="([^"]*)"/i)?.[1] ?? '').split(/\s+/).filter(Boolean), 'noopener']);
    const described = /\saria-describedby=/i.test(tag) ? '' : ` aria-describedby="${NOTE}"`;
    return `${tag.replace(/\s(?:target|rel)="[^"]*"/gi, '').slice(0, -1)} target="_blank" rel="${[...rel].join(' ')}"${described}>`;
  })));
  // One hidden note per page tells people using screen readers what the link will do.
  return changed ? parts.join('').replace(/<\/body>/i, `<span id="${NOTE}" hidden>Opens in a new tab</span></body>`) : html;
}

export default function newTab() {
  let host = '';
  return {
    name: 'new-tab',
    hooks: {
      'astro:config:done': ({ config }) => { host = new URL(config.site).hostname.replace(/^www\./, ''); },
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        for (const file of (await readdir(root, { recursive: true })).filter((name) => name.endsWith('.html'))) {
          const html = await readFile(join(root, file), 'utf8');
          const next = openInNewTab(html, host);
          if (next !== html) await writeFile(join(root, file), next);
        }
      },
    },
  };
}

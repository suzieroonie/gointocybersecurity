import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import newTab from './new-tab.mjs';

// The date each page last changed, for the sitemap. Written pages use their own "updated" date.
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const dates = JSON.parse(read('./src/dates.json'));
const changed = { '/': dates.home };
for (const folder of ['careers', 'training', 'exams', 'guides', 'site']) {
  const base = folder === 'site' ? '/' : `/${folder}/`;
  const found = readdirSync(new URL(`./src/content/${folder}/`, import.meta.url)).filter((name) => name.endsWith('.md')).map((name) => [name.slice(0, -3), read(`./src/content/${folder}/${name}`).match(/^updated: (\S+)/m)?.[1]]);
  for (const [name, date] of found) changed[`${base}${name}/`] = date;
  if (folder !== 'site') changed[base] = found.map(([, date]) => date).sort().at(-1);
}

export default defineConfig({
  site: 'https://gointocybersecurity.com',
  trailingSlash: 'always',
  integrations: [sitemap({ serialize: (item) => ({ ...item, lastmod: changed[new URL(item.url).pathname] ?? dates.records }) }), newTab()],
  vite: { plugins: [tailwindcss()] },
});

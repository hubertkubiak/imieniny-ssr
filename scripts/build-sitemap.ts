/** Generates `public/sitemap.xml` and `public/robots.txt`. Run it after `build-index.ts`. */
import { readFileSync, writeFileSync } from 'node:fs';
import type { NameIndex } from '../src/app/core/name-day.model.ts';
import { SITE_URL } from '../src/app/core/site.ts';

const publicUrl = new URL('../public/', import.meta.url);
const index: NameIndex = JSON.parse(readFileSync(new URL('data/names.json', publicUrl), 'utf8'));

const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const paths = [
  '/',
  ...months.map((month) => `/kalendarz/${month}`),
  ...Object.keys(index).map((slug) => `/imie/${slug}`),
];

writeFileSync(
  new URL('sitemap.xml', publicUrl),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')}
</urlset>
`,
);
writeFileSync(
  new URL('robots.txt', publicUrl),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
);
console.log(`sitemap.xml: ${paths.length} URLs`);

/** Generuje `public/sitemap.xml` i `public/robots.txt`. Uruchamiaj po `build-index.ts`. */
import { readFileSync, writeFileSync } from 'node:fs';
import type { IndeksImion } from '../src/app/core/imieniny.model.ts';
import { ADRES_WITRYNY } from '../src/app/core/witryna.ts';

const publicUrl = new URL('../public/', import.meta.url);
const indeks: IndeksImion = JSON.parse(
  readFileSync(new URL('data/imiona.json', publicUrl), 'utf8'),
);

const miesiace = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const sciezki = [
  '/',
  ...miesiace.map((miesiac) => `/kalendarz/${miesiac}`),
  ...Object.keys(indeks).map((slug) => `/imie/${slug}`),
];

writeFileSync(
  new URL('sitemap.xml', publicUrl),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sciezki.map((sciezka) => `  <url><loc>${ADRES_WITRYNY}${sciezka}</loc></url>`).join('\n')}
</urlset>
`,
);
writeFileSync(
  new URL('robots.txt', publicUrl),
  `User-agent: *\nAllow: /\n\nSitemap: ${ADRES_WITRYNY}/sitemap.xml\n`,
);
console.log(`sitemap.xml: ${sciezki.length} adresów`);

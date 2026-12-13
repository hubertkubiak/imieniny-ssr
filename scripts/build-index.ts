/** Generuje `public/data/imiona.json` (slug → imię i daty) z `public/data/imieniny.json`. */
import { readFileSync, writeFileSync } from 'node:fs';
import type { IndeksImion, KalendarzImienin } from '../src/app/core/imieniny.model.ts';
import { utworzSlug } from '../src/app/core/slug.ts';

const daneUrl = new URL('../public/data/', import.meta.url);
const kalendarz: KalendarzImienin = JSON.parse(
  readFileSync(new URL('imieniny.json', daneUrl), 'utf8'),
);

sprawdzDni(Object.keys(kalendarz));

const indeks: IndeksImion = {};
for (const [dzien, imiona] of Object.entries(kalendarz)) {
  if (imiona.length < 2 || imiona.length > 5 || new Set(imiona).size !== imiona.length) {
    throw new Error(`${dzien}: oczekiwano 2–5 różnych imion, jest: ${imiona.join(', ')}`);
  }
  for (const imie of imiona) {
    const slug = utworzSlug(imie);
    const wpis = (indeks[slug] ??= { imie, daty: [] });
    if (wpis.imie !== imie) {
      throw new Error(`Imiona „${wpis.imie}” i „${imie}” mają ten sam slug „${slug}”`);
    }
    wpis.daty.push(dzien);
  }
}

const posortowany = Object.fromEntries(
  Object.entries(indeks)
    .sort(([, a], [, b]) => a.imie.localeCompare(b.imie, 'pl'))
    .map(([slug, wpis]) => [slug, { ...wpis, daty: wpis.daty.sort() }]),
);
writeFileSync(new URL('imiona.json', daneUrl), JSON.stringify(posortowany) + '\n');
console.log(`imiona.json: ${Object.keys(posortowany).length} imion`);

/** Plik musi zawierać każdy dzień roku przestępnego, dokładnie raz. */
function sprawdzDni(klucze: string[]): void {
  const oczekiwane = Array.from({ length: 366 }, (_, i) =>
    new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(5, 10),
  );
  const brakujace = oczekiwane.filter((dzien) => !klucze.includes(dzien));
  const nadmiarowe = klucze.filter((dzien) => !oczekiwane.includes(dzien));
  if (brakujace.length || nadmiarowe.length) {
    throw new Error(`Brakujące dni: [${brakujace}], błędne klucze: [${nadmiarowe}]`);
  }
}

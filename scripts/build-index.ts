/** Generates `public/data/names.json` (slug → name and dates) from `public/data/imieniny.json`. */
import { readFileSync, writeFileSync } from 'node:fs';
import type { NameDayCalendar, NameIndex } from '../src/app/core/name-day.model.ts';
import { createSlug } from '../src/app/core/slug.ts';

const dataUrl = new URL('../public/data/', import.meta.url);
const calendar: NameDayCalendar = JSON.parse(
  readFileSync(new URL('imieniny.json', dataUrl), 'utf8'),
);

checkDays(Object.keys(calendar));

const index: NameIndex = {};
for (const [monthDay, names] of Object.entries(calendar)) {
  if (names.length < 2 || names.length > 5 || new Set(names).size !== names.length) {
    throw new Error(`${monthDay}: expected 2–5 different names, got: ${names.join(', ')}`);
  }
  for (const name of names) {
    const slug = createSlug(name);
    const entry = (index[slug] ??= { name, dates: [] });
    if (entry.name !== name) {
      throw new Error(`Names "${entry.name}" and "${name}" share the same slug "${slug}"`);
    }
    entry.dates.push(monthDay);
  }
}

const sorted = Object.fromEntries(
  Object.entries(index)
    .sort(([, a], [, b]) => a.name.localeCompare(b.name, 'pl'))
    .map(([slug, entry]) => [slug, { ...entry, dates: entry.dates.sort() }]),
);
writeFileSync(new URL('names.json', dataUrl), JSON.stringify(sorted) + '\n');
console.log(`names.json: ${Object.keys(sorted).length} names`);

/** The file must contain every day of a leap year exactly once. */
function checkDays(keys: string[]): void {
  const expected = Array.from({ length: 366 }, (_, i) =>
    new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(5, 10),
  );
  const missing = expected.filter((monthDay) => !keys.includes(monthDay));
  const unexpected = keys.filter((monthDay) => !expected.includes(monthDay));
  if (missing.length || unexpected.length) {
    throw new Error(`Missing days: [${missing}], invalid keys: [${unexpected}]`);
  }
}

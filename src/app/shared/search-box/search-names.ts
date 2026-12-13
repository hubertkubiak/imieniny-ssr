import { NameIndex } from '../../core/name-day.model';
import { createSlug } from '../../core/slug';

export interface Suggestion {
  slug: string;
  name: string;
}

/** Names matching the phrase regardless of diacritics. Those starting with it come first. */
export function searchNames(index: NameIndex, phrase: string, limit = 8): Suggestion[] {
  const query = createSlug(phrase);
  if (!query) return [];
  const all = Object.entries(index).map(([slug, { name }]) => ({ slug, name }));
  return [
    ...all.filter(({ slug }) => slug.startsWith(query)),
    ...all.filter(({ slug }) => slug.indexOf(query) > 0),
  ].slice(0, limit);
}

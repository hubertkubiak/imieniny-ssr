/**
 * Turns a name into a slug: lowercase, without Polish diacritics (e.g. "Mieczysław" → "mieczyslaw").
 * Also used in `scripts/`, so this file must not import anything from Angular.
 */
export function createSlug(text: string): string {
  return text
    .trim()
    .toLocaleLowerCase('pl')
    .replaceAll('ł', 'l') // NFD does not decompose "ł" into a letter and a diacritic
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

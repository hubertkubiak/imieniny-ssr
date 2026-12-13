/**
 * Zamienia imię na slug: małe litery, bez polskich znaków (np. „Mieczysław” → „mieczyslaw”).
 * Używane też w `scripts/`, więc plik nie może importować niczego z Angulara.
 */
export function utworzSlug(tekst: string): string {
  return tekst
    .trim()
    .toLocaleLowerCase('pl')
    .replaceAll('ł', 'l') // „ł” nie rozkłada się w NFD na literę i znak diakrytyczny
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

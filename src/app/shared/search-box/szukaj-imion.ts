import { IndeksImion } from '../../core/imieniny.model';
import { utworzSlug } from '../../core/slug';

export interface Podpowiedz {
  slug: string;
  imie: string;
}

/** Imiona pasujące do frazy bez względu na diakrytyki. Najpierw te, które się od niej zaczynają. */
export function szukajImion(indeks: IndeksImion, fraza: string, limit = 8): Podpowiedz[] {
  const szukane = utworzSlug(fraza);
  if (!szukane) return [];
  const wszystkie = Object.entries(indeks).map(([slug, { imie }]) => ({ slug, imie }));
  return [
    ...wszystkie.filter(({ slug }) => slug.startsWith(szukane)),
    ...wszystkie.filter(({ slug }) => slug.indexOf(szukane) > 0),
  ].slice(0, limit);
}

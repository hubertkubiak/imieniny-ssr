import { NajblizszaData, najblizszaData } from './daty';
import { IndeksImion } from './imieniny.model';
import { Osoba } from './moje.service';

export interface OsobaZData extends Osoba {
  /** `null`, gdy imię zniknęło z kalendarza po dodaniu osoby do listy. */
  najblizsza: NajblizszaData | null;
}

/** Osoby posortowane po najbliższych imieninach; te bez daty trafiają na koniec. */
export function posortujPoDacie(
  osoby: readonly Osoba[],
  indeks: IndeksImion,
  dzis: string,
): OsobaZData[] {
  return osoby
    .map((osoba) => ({
      ...osoba,
      najblizsza: najblizszaData(indeks[osoba.slug]?.daty ?? [], dzis),
    }))
    .sort((a, b) => (a.najblizsza?.dni ?? Infinity) - (b.najblizsza?.dni ?? Infinity) || 0);
}

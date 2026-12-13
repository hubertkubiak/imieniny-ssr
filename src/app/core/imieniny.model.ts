/** Klucz `MM-DD` → lista imion (`public/data/imieniny.json`). */
export type KalendarzImienin = Record<string, string[]>;

export interface WpisImienia {
  imie: string;
  /** Daty w formacie `MM-DD`, rosnąco. */
  daty: string[];
}

/** Slug → imię i jego daty (`public/data/imiona.json`, plik generowany). */
export type IndeksImion = Record<string, WpisImienia>;

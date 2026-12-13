/**
 * Czyste funkcje kalendarzowe. Dzień to napis `YYYY-MM-DD`, dzień roku to `MM-DD`.
 * Arytmetyka idzie po UTC, więc zmiana czasu nie psuje liczenia dni.
 */

const DZIEN_MS = 86_400_000;

/** 29 lutego w roku nieprzestępnym obchodzimy 28 lutego. */
const DZIEN_PRZESTEPNY = '02-29';
const ZASTEPCZY_DZIEN = '02-28';

const formatWarszawa = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Warsaw',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const formatPelny = new Intl.DateTimeFormat('pl', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const formatDzienMiesiac = new Intl.DateTimeFormat('pl', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
});
const formatMiesiac = new Intl.DateTimeFormat('pl', { timeZone: 'UTC', month: 'long' });
const formatDzienTygodnia = new Intl.DateTimeFormat('pl', { timeZone: 'UTC', weekday: 'long' });

/** Bieżący dzień w Warszawie, niezależnie od strefy serwera i przeglądarki. */
export function dzisWarszawa(teraz: Date = new Date()): string {
  const czesci = Object.fromEntries(
    formatWarszawa.formatToParts(teraz).map(({ type, value }) => [type, value]),
  );
  return `${czesci['year']}-${czesci['month']}-${czesci['day']}`;
}

export function dodajDni(dzien: string, ile: number): string {
  return naIso(naUtc(dzien) + ile * DZIEN_MS);
}

export function roznicaDni(od: string, doDnia: string): number {
  return Math.round((naUtc(doDnia) - naUtc(od)) / DZIEN_MS);
}

export function czyPrzestepny(rok: number): boolean {
  return (rok % 4 === 0 && rok % 100 !== 0) || rok % 400 === 0;
}

/** Dni kalendarza (`MM-DD`), których imieniny przypadają danego dnia: zwykle jeden, 28.02 czasem dwa. */
export function dniRoku(dzien: string): string[] {
  const dzienRoku = dzien.slice(5);
  const rok = Number(dzien.slice(0, 4));
  return dzienRoku === ZASTEPCZY_DZIEN && !czyPrzestepny(rok)
    ? [ZASTEPCZY_DZIEN, DZIEN_PRZESTEPNY]
    : [dzienRoku];
}

export interface NajblizszaData {
  /** `YYYY-MM-DD` */
  data: string;
  dni: number;
}

/** Najbliższe wystąpienie jednej z dat `MM-DD`, licząc od `dzis` włącznie. */
export function najblizszaData(daty: readonly string[], dzis: string): NajblizszaData | null {
  const rok = Number(dzis.slice(0, 4));
  const kandydaci = daty
    .flatMap((data) => [wRoku(data, rok), wRoku(data, rok + 1)])
    .filter((data) => data >= dzis)
    .sort();
  const data = kandydaci.at(0);
  return data ? { data, dni: roznicaDni(dzis, data) } : null;
}

/** „niedziela, 13 grudnia” */
export function formatujDzien(dzien: string): string {
  return formatPelny.format(naUtc(dzien));
}

/** „niedziela” */
export function nazwaDniaTygodnia(dzien: string): string {
  return formatDzienTygodnia.format(naUtc(dzien));
}

/** `03-14` → „14 marca” */
export function formatujDzienRoku(dzienRoku: string): string {
  return formatDzienMiesiac.format(naUtc(`2024-${dzienRoku}`));
}

/** `03` → „marzec” */
export function nazwaMiesiaca(miesiac: string): string {
  return formatMiesiac.format(naUtc(`2024-${miesiac}-01`));
}

function wRoku(dzienRoku: string, rok: number): string {
  const dzien = dzienRoku === DZIEN_PRZESTEPNY && !czyPrzestepny(rok) ? ZASTEPCZY_DZIEN : dzienRoku;
  return `${rok}-${dzien}`;
}

function naUtc(dzien: string): number {
  return Date.parse(`${dzien}T00:00:00Z`);
}

function naIso(czas: number): string {
  return new Date(czas).toISOString().slice(0, 10);
}

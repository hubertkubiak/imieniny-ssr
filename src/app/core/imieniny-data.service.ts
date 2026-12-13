import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, shareReplay } from 'rxjs';
import { dniRoku } from './daty';
import { IndeksImion, KalendarzImienin } from './imieniny.model';

export const URL_KALENDARZA = '/data/imieniny.json';
export const URL_INDEKSU = '/data/imiona.json';

/** Dane statyczne pobierane co najwyżej raz na uruchomienie aplikacji. */
@Injectable({ providedIn: 'root' })
export class ImieninyDataService {
  private readonly http = inject(HttpClient);

  readonly kalendarz$: Observable<KalendarzImienin> = this.http
    .get<KalendarzImienin>(URL_KALENDARZA)
    .pipe(shareReplay(1));

  readonly indeks$: Observable<IndeksImion> = this.http
    .get<IndeksImion>(URL_INDEKSU)
    .pipe(shareReplay(1));

  czyIstnieje(slug: string): Observable<boolean> {
    return this.indeks$.pipe(map((indeks) => Object.hasOwn(indeks, slug)));
  }
}

/** Imiona świętujące w dniu `YYYY-MM-DD`, z uwzględnieniem 29 lutego. */
export function imionaNaDzien(kalendarz: KalendarzImienin, dzien: string): string[] {
  return [...new Set(dniRoku(dzien).flatMap((dzienRoku) => kalendarz[dzienRoku] ?? []))];
}

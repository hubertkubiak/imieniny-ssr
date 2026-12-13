import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, shareReplay } from 'rxjs';
import { monthDaysFor } from './dates';
import { NameDayCalendar, NameIndex } from './name-day.model';

export const CALENDAR_URL = '/data/imieniny.json';
export const INDEX_URL = '/data/names.json';

/** Static data, fetched at most once per application run. */
@Injectable({ providedIn: 'root' })
export class NameDayDataService {
  private readonly http = inject(HttpClient);

  readonly calendar$: Observable<NameDayCalendar> = this.http
    .get<NameDayCalendar>(CALENDAR_URL)
    .pipe(shareReplay(1));

  readonly index$: Observable<NameIndex> = this.http.get<NameIndex>(INDEX_URL).pipe(shareReplay(1));

  exists(slug: string): Observable<boolean> {
    return this.index$.pipe(map((index) => Object.hasOwn(index, slug)));
  }
}

/** Names celebrated on a `YYYY-MM-DD` day, with February 29 taken into account. */
export function namesOnDay(calendar: NameDayCalendar, day: string): string[] {
  return [...new Set(monthDaysFor(day).flatMap((monthDay) => calendar[monthDay] ?? []))];
}

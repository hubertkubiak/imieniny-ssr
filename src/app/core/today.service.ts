import { Injectable } from '@angular/core';
import { todayInWarsaw } from './dates';

/** The only source of "today" in the app. In tests, replace this service instead of the clock. */
@Injectable({ providedIn: 'root' })
export class TodayService {
  /** The current day in Warsaw as `YYYY-MM-DD`. */
  today(): string {
    return todayInWarsaw();
  }
}

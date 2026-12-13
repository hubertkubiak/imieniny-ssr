import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { todayAfterHydration } from '../../../core/after-hydration';
import { formatDay } from '../../../core/dates';
import { MyListService } from '../../../core/my-list.service';
import { NameDayDataService } from '../../../core/name-day-data.service';
import { sortByNextDate } from '../../../core/upcoming';
import { Countdown } from '../../../shared/countdown/countdown';

const VISIBLE_COUNT = 3;

@Component({
  selector: 'app-upcoming-from-list',
  imports: [Countdown, RouterLink],
  templateUrl: './upcoming-from-list.html',
  styleUrl: './upcoming-from-list.scss',
})
export class UpcomingFromList {
  private readonly data = inject(NameDayDataService);
  private readonly myList = inject(MyListService);

  protected readonly today = todayAfterHydration();
  protected readonly isEmpty = computed(() => this.myList.people().length === 0);
  protected readonly formatDay = formatDay;

  /** The name index is needed only when there is someone on the list. */
  protected readonly index = rxResource({
    params: () => (this.today() !== null && !this.isEmpty()) || undefined,
    stream: () => this.data.index$,
  });

  protected readonly upcoming = computed(() => {
    const today = this.today();
    if (!today || !this.index.hasValue()) return null;
    return sortByNextDate(this.myList.people(), this.index.value(), today).slice(0, VISIBLE_COUNT);
  });
}

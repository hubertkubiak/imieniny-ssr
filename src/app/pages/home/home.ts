import { isPlatformServer } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  inject,
  input,
  makeStateKey,
  PLATFORM_ID,
  signal,
  TransferState,
} from '@angular/core';
import { Router } from '@angular/router';
import { addDays, formatDay, formatMonthDay, weekdayName } from '../../core/dates';
import { NameDayDataService, namesOnDay } from '../../core/name-day-data.service';
import { NameDayCalendar } from '../../core/name-day.model';
import { SeoService } from '../../core/seo.service';
import { createSlug } from '../../core/slug';
import { TodayService } from '../../core/today.service';
import { NameChip } from '../../shared/name-chip/name-chip';
import { SearchBox } from '../../shared/search-box/search-box';
import { UpcomingFromList } from './upcoming-from-list/upcoming-from-list';

const SERVER_TODAY = makeStateKey<string>('today');

@Component({
  selector: 'app-home',
  imports: [NameChip, SearchBox, UpcomingFromList],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly router = inject(Router);
  private readonly data = inject(NameDayDataService);
  private readonly todayService = inject(TodayService);

  readonly calendar = input.required<NameDayCalendar>();

  private readonly currentDay = signal(this.initialDay());
  protected readonly query = signal('');
  protected readonly unknownName = signal('');

  protected readonly today = computed(() => this.describeDay(this.currentDay()));
  protected readonly tomorrow = computed(() => this.describeDay(addDays(this.currentDay(), 1)));

  constructor() {
    // The HTML may have been cached past midnight, so check the date again after hydration.
    afterNextRender(() => this.currentDay.set(this.todayService.today()));

    const seo = inject(SeoService);
    effect(() => {
      const { label, names } = this.today();
      const list = names.join(', ');
      seo.update({
        title: `Imieniny dziś: ${list}`,
        description: `Dziś jest ${label}. Imieniny obchodzą: ${list}. Sprawdź, kto świętuje jutro, i znajdź datę imienin dowolnej osoby.`,
        path: '/',
      });
    });
  }

  protected openName(slug: string): void {
    void this.router.navigate(['/imie', slug]);
  }

  /** Enter without a selected suggestion: navigates only on an exact match. */
  protected search(): void {
    const text = this.query().trim();
    const slug = createSlug(text);
    if (!slug) return;
    this.data.exists(slug).subscribe((exists) => {
      if (exists) this.openName(slug);
      else this.unknownName.set(text);
    });
  }

  /** During hydration, uses the date the server used, so that the DOM matches its HTML. */
  private initialDay(): string {
    const state = inject(TransferState);
    const day = state.get(SERVER_TODAY, null) ?? this.todayService.today();
    if (isPlatformServer(inject(PLATFORM_ID))) state.set(SERVER_TODAY, day);
    return day;
  }

  private describeDay(day: string) {
    return {
      day,
      label: formatDay(day),
      weekday: weekdayName(day),
      dayNumber: Number(day.slice(8)),
      month: formatMonthDay(day.slice(5)).split(' ')[1],
      names: namesOnDay(this.calendar(), day),
    };
  }
}

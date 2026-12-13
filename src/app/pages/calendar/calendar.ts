import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { todayAfterHydration } from '../../core/after-hydration';
import { formatMonthDay, monthName } from '../../core/dates';
import { NameDayCalendar } from '../../core/name-day.model';
import { SeoService } from '../../core/seo.service';
import { NameChip } from '../../shared/name-chip/name-chip';

@Component({
  selector: 'app-calendar',
  imports: [NameChip, RouterLink],
  templateUrl: './calendar.html',
  styleUrl: './calendar.scss',
})
export class Calendar {
  /** `01`–`12`, enforced by the route guard. */
  readonly month = input.required<string>();
  readonly calendar = input.required<NameDayCalendar>();

  private readonly today = todayAfterHydration();
  protected readonly todayMonthDay = computed(() => this.today()?.slice(5));

  protected readonly name = computed(() => monthName(this.month()));
  protected readonly previous = computed(() => this.adjacentMonth(-1));
  protected readonly next = computed(() => this.adjacentMonth(1));
  protected readonly days = computed(() =>
    Object.entries(this.calendar())
      .filter(([date]) => date.startsWith(`${this.month()}-`))
      .map(([date, names]) => ({
        date,
        names,
        number: Number(date.slice(3)),
        label: formatMonthDay(date),
      })),
  );

  constructor() {
    const seo = inject(SeoService);
    effect(() =>
      seo.update({
        title: `Kalendarz imienin: ${this.name()}`,
        description: `Imieniny na każdy dzień miesiąca: ${this.name()}. Kliknij imię, żeby zobaczyć wszystkie jego daty.`,
        path: `/kalendarz/${this.month()}`,
      }),
    );
  }

  private adjacentMonth(step: 1 | -1): { number: string; name: string } {
    const number = String(((Number(this.month()) - 1 + step + 12) % 12) + 1).padStart(2, '0');
    return { number, name: monthName(number) };
  }
}

import { Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { todayAfterHydration } from '../../core/after-hydration';
import { findNextDate, formatDay, formatMonthDay, monthName } from '../../core/dates';
import { genitive } from '../../core/declension';
import { MyListService } from '../../core/my-list.service';
import { NameEntry } from '../../core/name-day.model';
import { SeoService } from '../../core/seo.service';
import { Countdown } from '../../shared/countdown/countdown';

@Component({
  selector: 'app-name-details',
  imports: [Countdown, RouterLink],
  templateUrl: './name-details.html',
  styleUrl: './name-details.scss',
})
export class NameDetails {
  private readonly myList = inject(MyListService);

  readonly slug = input.required<string>();
  readonly entry = input.required<NameEntry>();

  protected readonly formatDay = formatDay;
  protected readonly genitiveName = computed(() => genitive(this.entry().name));
  protected readonly dates = computed(() =>
    this.entry().dates.map((date) => ({ date, label: formatMonthDay(date) })),
  );
  protected readonly months = computed(() =>
    [...new Set(this.entry().dates.map((date) => date.slice(0, 2)))].map((number) => ({
      number,
      name: monthName(number),
    })),
  );
  protected readonly hasLeapDay = computed(() => this.entry().dates.includes('02-29'));

  // Prerendering would freeze these values on the build day, so they are computed in the browser.
  protected readonly today = todayAfterHydration();
  protected readonly next = computed(() => {
    const today = this.today();
    return today ? findNextDate(this.entry().dates, today) : null;
  });
  protected readonly isOnList = computed(
    () => this.today() !== null && this.myList.hasName(this.slug()),
  );

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const name = this.genitiveName();
      const dates = this.dates()
        .map(({ label }) => label)
        .join(', ');
      seo.update({
        title: `Imieniny ${name} — kiedy?`,
        description: `Kiedy są imieniny ${name}? Daty w kalendarzu: ${dates}. Sprawdź, ile dni zostało do najbliższych.`,
        path: `/imie/${this.slug()}`,
      });
    });
  }

  protected add(): void {
    if (this.isOnList()) return;
    this.myList.add({ slug: this.slug(), name: this.entry().name, label: '' });
  }
}

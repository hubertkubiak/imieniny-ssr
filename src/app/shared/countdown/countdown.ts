import { Component, computed, input } from '@angular/core';

/** A "za X dni" countdown. The value depends on "today", so show it only after hydration. */
@Component({
  selector: 'app-countdown',
  template: `{{ text() }}`,
  styleUrl: './countdown.scss',
  host: { '[class.today]': 'days() === 0' },
})
export class Countdown {
  readonly days = input.required<number>();

  protected readonly text = computed(() => {
    const days = this.days();
    if (days === 0) return 'dziś!';
    if (days === 1) return 'jutro';
    return `za ${days} dni`;
  });
}

import { Component, computed, input } from '@angular/core';

/** Licznik „za X dni”. Wartość zależy od „dziś”, więc pokazuj go dopiero po hydracji. */
@Component({
  selector: 'app-countdown',
  template: `{{ tekst() }}`,
  styleUrl: './countdown.scss',
  host: { '[class.dzis]': 'dni() === 0' },
})
export class Countdown {
  readonly dni = input.required<number>();

  protected readonly tekst = computed(() => {
    const dni = this.dni();
    if (dni === 0) return 'dziś!';
    if (dni === 1) return 'jutro';
    return `za ${dni} dni`;
  });
}

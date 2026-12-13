import { afterNextRender, inject, Signal, signal } from '@angular/core';
import { TodayService } from './today.service';

/**
 * A signal that turns `true` only after the first render in the browser.
 * It is `false` on the server and during hydration, so the DOM is the same on both sides.
 * Show anything that depends on "today" or `localStorage` only behind this signal.
 */
export function afterHydration(): Signal<boolean> {
  const ready = signal(false);
  afterNextRender(() => ready.set(true));
  return ready.asReadonly();
}

/** The current day in Warsaw, or `null` before hydration. */
export function todayAfterHydration(): Signal<string | null> {
  const service = inject(TodayService);
  const today = signal<string | null>(null);
  afterNextRender(() => today.set(service.today()));
  return today.asReadonly();
}

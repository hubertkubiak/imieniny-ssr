import { afterNextRender, inject, Signal, signal } from '@angular/core';
import { DzisService } from './dzis.service';

/**
 * Signal, który zmienia się na `true` dopiero po pierwszym renderze w przeglądarce.
 * Na serwerze i w trakcie hydracji jest `false`, więc DOM po obu stronach jest taki sam.
 * Wszystko, co zależy od „dziś” albo `localStorage`, pokazuj dopiero za tym signalem.
 */
export function poHydracji(): Signal<boolean> {
  const gotowe = signal(false);
  afterNextRender(() => gotowe.set(true));
  return gotowe.asReadonly();
}

/** Bieżący dzień w Warszawie, a przed hydracją `null`. */
export function dzisPoHydracji(): Signal<string | null> {
  const usluga = inject(DzisService);
  const dzis = signal<string | null>(null);
  afterNextRender(() => dzis.set(usluga.dzis()));
  return dzis.asReadonly();
}

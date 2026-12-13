import { Injectable } from '@angular/core';
import { dzisWarszawa } from './daty';

/** Jedyne źródło „dziś” w aplikacji. W testach podmień tę usługę zamiast zegara. */
@Injectable({ providedIn: 'root' })
export class DzisService {
  /** Bieżący dzień w Warszawie jako `YYYY-MM-DD`. */
  dzis(): string {
    return dzisWarszawa();
  }
}

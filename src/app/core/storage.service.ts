import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';

/**
 * Jedyne miejsce, które dotyka `localStorage`. Na serwerze oraz gdy przeglądarka blokuje
 * zapis (np. tryb prywatny, pełny limit) metody nic nie robią, zamiast rzucać błędem.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly przegladarka = isPlatformBrowser(inject(PLATFORM_ID));

  /** Zwraca `null`, gdy klucza nie ma, nie da się go odczytać albo wartość nie jest JSON-em. */
  odczytaj(klucz: string): unknown {
    if (!this.przegladarka) return null;
    try {
      return JSON.parse(localStorage.getItem(klucz) ?? 'null');
    } catch {
      return null;
    }
  }

  /** Zwraca `false`, gdy wartości nie udało się utrwalić. */
  zapisz(klucz: string, wartosc: unknown): boolean {
    if (!this.przegladarka) return false;
    try {
      localStorage.setItem(klucz, JSON.stringify(wartosc));
      return true;
    } catch {
      return false;
    }
  }

  /** Wywołuje `reakcja`, gdy inna karta zmieni wartość pod kluczem. */
  nasluchuj(klucz: string, reakcja: () => void): void {
    if (!this.przegladarka) return;
    window.addEventListener('storage', (zdarzenie) => {
      // klucz === null oznacza localStorage.clear()
      if (zdarzenie.key === klucz || zdarzenie.key === null) reakcja();
    });
  }
}

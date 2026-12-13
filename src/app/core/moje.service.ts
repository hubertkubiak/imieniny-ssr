import { inject, Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';

export interface Osoba {
  id: string;
  slug: string;
  imie: string;
  /** Np. „Kasia z pracy”. Pusty napis, gdy użytkownik jej nie podał. */
  etykieta: string;
}

export const KLUCZ_MOICH = 'imieniny.moje';

/** Lista „moich” osób: signal zsynchronizowany z `localStorage`. */
@Injectable({ providedIn: 'root' })
export class MojeService {
  private readonly storage = inject(StorageService);
  private readonly stan = signal<readonly Osoba[]>(this.wczytaj());

  readonly osoby = this.stan.asReadonly();

  constructor() {
    this.storage.nasluchuj(KLUCZ_MOICH, () => this.stan.set(this.wczytaj()));
  }

  dodaj(osoba: Omit<Osoba, 'id'>): void {
    this.ustaw([...this.stan(), { ...osoba, id: this.nowyId() }]);
  }

  usun(id: string): void {
    this.ustaw(this.stan().filter((osoba) => osoba.id !== id));
  }

  maImie(slug: string): boolean {
    return this.stan().some((osoba) => osoba.slug === slug);
  }

  private ustaw(osoby: readonly Osoba[]): void {
    this.stan.set(osoby);
    this.storage.zapisz(KLUCZ_MOICH, osoby);
  }

  /** `localStorage` może edytować każdy, więc odrzucamy wpisy o złym kształcie. */
  private wczytaj(): Osoba[] {
    const dane = this.storage.odczytaj(KLUCZ_MOICH);
    return Array.isArray(dane) ? dane.filter(czyOsoba) : [];
  }

  /** Bez `crypto.randomUUID()`, bo działa tylko przez HTTPS i na localhost. */
  private nowyId(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function czyOsoba(wartosc: unknown): wartosc is Osoba {
  if (typeof wartosc !== 'object' || wartosc === null) return false;
  const osoba = wartosc as Record<keyof Osoba, unknown>;
  return [osoba.id, osoba.slug, osoba.imie, osoba.etykieta].every(
    (pole) => typeof pole === 'string',
  );
}

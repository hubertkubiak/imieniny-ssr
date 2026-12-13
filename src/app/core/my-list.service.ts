import { inject, Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';

export interface Person {
  id: string;
  slug: string;
  name: string;
  /** E.g. "Kasia z pracy". An empty string when the user did not provide one. */
  label: string;
}

export const MY_LIST_KEY = 'imieniny.moje';

/** The user's list of people: a signal synchronized with `localStorage`. */
@Injectable({ providedIn: 'root' })
export class MyListService {
  private readonly storage = inject(StorageService);
  private readonly state = signal<readonly Person[]>(this.load());

  readonly people = this.state.asReadonly();

  constructor() {
    this.storage.watch(MY_LIST_KEY, () => this.state.set(this.load()));
  }

  add(person: Omit<Person, 'id'>): void {
    this.update([...this.state(), { ...person, id: this.newId() }]);
  }

  remove(id: string): void {
    this.update(this.state().filter((person) => person.id !== id));
  }

  hasName(slug: string): boolean {
    return this.state().some((person) => person.slug === slug);
  }

  private update(people: readonly Person[]): void {
    this.state.set(people);
    this.storage.write(MY_LIST_KEY, people);
  }

  /** Anyone can edit `localStorage`, so entries with an invalid shape are dropped. */
  private load(): Person[] {
    const data = this.storage.read(MY_LIST_KEY);
    return Array.isArray(data) ? data.map(upgradeLegacyEntry).filter(isPerson) : [];
  }

  /** Avoids `crypto.randomUUID()`, which only works over HTTPS and on localhost. */
  private newId(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

/** Earlier versions stored the name and label under the Polish keys `imie` and `etykieta`. */
function upgradeLegacyEntry(value: unknown): unknown {
  if (typeof value !== 'object' || value === null || !('imie' in value)) return value;
  const { imie, etykieta, ...rest } = value as Record<string, unknown>;
  return { ...rest, name: imie, label: etykieta };
}

function isPerson(value: unknown): value is Person {
  if (typeof value !== 'object' || value === null) return false;
  const person = value as Record<keyof Person, unknown>;
  return [person.id, person.slug, person.name, person.label].every(
    (field) => typeof field === 'string',
  );
}

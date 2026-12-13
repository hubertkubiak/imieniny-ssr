import { findNextDate, NextDate } from './dates';
import { Person } from './my-list.service';
import { NameIndex } from './name-day.model';

export interface PersonWithDate extends Person {
  /** `null` when the name disappeared from the calendar after the person was added to the list. */
  next: NextDate | null;
}

/** People sorted by their next name day; those without a date go last. */
export function sortByNextDate(
  people: readonly Person[],
  index: NameIndex,
  today: string,
): PersonWithDate[] {
  return people
    .map((person) => ({
      ...person,
      next: findNextDate(index[person.slug]?.dates ?? [], today),
    }))
    .sort((a, b) => (a.next?.days ?? Infinity) - (b.next?.days ?? Infinity) || 0);
}

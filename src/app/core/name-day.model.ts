/** `MM-DD` key → list of names (`public/data/imieniny.json`). */
export type NameDayCalendar = Record<string, string[]>;

export interface NameEntry {
  name: string;
  /** Dates in `MM-DD` format, ascending. */
  dates: string[];
}

/** Slug → name and its dates (`public/data/names.json`, a generated file). */
export type NameIndex = Record<string, NameEntry>;

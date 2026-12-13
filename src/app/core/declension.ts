/** Names whose genitive cannot be derived from the ending. */
const EXCEPTIONS: Record<string, string> = {
  Aleksander: 'Aleksandra',
  Beatrycze: 'Beatrycze',
  Hugo: 'Hugona',
  Iwo: 'Iwona',
  Sylwester: 'Sylwestra',
};

/** [nominative ending, genitive ending]. The first matching rule wins. */
const RULES: [RegExp, string][] = [
  // feminine, and masculine ending in -a
  [/([aeou])ja$/, '$1i'], // Maja → Mai
  [/([ji])a$/, '$1i'], // Alicja → Alicji, Maria → Marii
  [/ea$/, 'ei'], // Salomea → Salomei
  [/([kgl])a$/, '$1i'], // Monika → Moniki, Izabela → Izabeli
  [/a$/, 'y'], // Ewa → Ewy, Barnaba → Barnaby
  // masculine declined like adjectives
  [/li$/, 'lego'], // Bazyli → Bazylego
  [/i$/, 'iego'], // Antoni → Antoniego
  [/y$/, 'ego'], // Jerzy → Jerzego
  // masculine with a fleeting "e"
  [/niec$/, 'ńca'], // Wawrzyniec → Wawrzyńca
  [/ek$/, 'ka'], // Marek → Marka
  [/eł$/, 'ła'], // Paweł → Pawła
  // other masculine
  [/$/, 'a'], // Jan → Jana
];

/**
 * The genitive of a Polish name: "Mieczysław" → "Mieczysława". The rules are tailored to the names
 * in `imieniny.json`; after adding an unusual name, check whether it needs an exception.
 */
export function genitive(name: string): string {
  const exception = EXCEPTIONS[name];
  if (exception) return exception;
  const rule = RULES.find(([ending]) => ending.test(name));
  return rule ? name.replace(rule[0], rule[1]) : name;
}

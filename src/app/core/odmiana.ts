/** Imiona, których dopełniacza nie da się wyprowadzić z końcówki. */
const WYJATKI: Record<string, string> = {
  Aleksander: 'Aleksandra',
  Beatrycze: 'Beatrycze',
  Hugo: 'Hugona',
  Iwo: 'Iwona',
  Sylwester: 'Sylwestra',
};

/** [końcówka mianownika, końcówka dopełniacza]. Liczy się pierwsza pasująca reguła. */
const REGULY: [RegExp, string][] = [
  // żeńskie i męskie na -a
  [/([aeou])ja$/, '$1i'], // Maja → Mai
  [/([ji])a$/, '$1i'], // Alicja → Alicji, Maria → Marii
  [/ea$/, 'ei'], // Salomea → Salomei
  [/([kgl])a$/, '$1i'], // Monika → Moniki, Izabela → Izabeli
  [/a$/, 'y'], // Ewa → Ewy, Barnaba → Barnaby
  // męskie odmieniane jak przymiotniki
  [/li$/, 'lego'], // Bazyli → Bazylego
  [/i$/, 'iego'], // Antoni → Antoniego
  [/y$/, 'ego'], // Jerzy → Jerzego
  // męskie z ruchomym „e”
  [/niec$/, 'ńca'], // Wawrzyniec → Wawrzyńca
  [/ek$/, 'ka'], // Marek → Marka
  [/eł$/, 'ła'], // Paweł → Pawła
  // pozostałe męskie
  [/$/, 'a'], // Jan → Jana
];

/**
 * Dopełniacz imienia: „Mieczysław” → „Mieczysława”. Reguły dobrane do imion
 * z `imieniny.json`; po dodaniu nietypowego imienia sprawdź, czy nie trzeba wyjątku.
 */
export function dopelniacz(imie: string): string {
  const wyjatek = WYJATKI[imie];
  if (wyjatek) return wyjatek;
  const regula = REGULY.find(([koncowka]) => koncowka.test(imie));
  return regula ? imie.replace(regula[0], regula[1]) : imie;
}

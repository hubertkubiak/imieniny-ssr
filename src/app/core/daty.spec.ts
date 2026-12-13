import {
  czyPrzestepny,
  dniRoku,
  dodajDni,
  dzisWarszawa,
  formatujDzien,
  formatujDzienRoku,
  najblizszaData,
  nazwaMiesiaca,
} from './daty';

describe('dzisWarszawa', () => {
  it('zwraca już następny dzień, gdy w UTC jest jeszcze „wczoraj”', () => {
    expect(dzisWarszawa(new Date('2026-12-12T23:30:00Z'))).toBe('2026-12-13'); // CET, +1
    expect(dzisWarszawa(new Date('2026-07-12T22:30:00Z'))).toBe('2026-07-13'); // CEST, +2
  });

  it('zmienia dzień dokładnie o północy w Warszawie', () => {
    expect(dzisWarszawa(new Date('2026-12-12T22:59:59.999Z'))).toBe('2026-12-12');
    expect(dzisWarszawa(new Date('2026-12-12T23:00:00Z'))).toBe('2026-12-13');
    expect(dzisWarszawa(new Date('2026-07-12T21:59:59.999Z'))).toBe('2026-07-12');
    expect(dzisWarszawa(new Date('2026-07-12T22:00:00Z'))).toBe('2026-07-13');
  });

  it('obsługuje przełom roku', () => {
    expect(dzisWarszawa(new Date('2026-12-31T22:59:00Z'))).toBe('2026-12-31');
    expect(dzisWarszawa(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
  });

  it('obsługuje koniec lutego w roku przestępnym i nieprzestępnym', () => {
    expect(dzisWarszawa(new Date('2028-02-28T23:30:00Z'))).toBe('2028-02-29');
    expect(dzisWarszawa(new Date('2027-02-28T23:30:00Z'))).toBe('2027-03-01');
  });
});

describe('dodajDni', () => {
  it('przechodzi przez koniec roku, luty i zmianę czasu', () => {
    expect(dodajDni('2026-12-31', 1)).toBe('2027-01-01');
    expect(dodajDni('2027-02-28', 1)).toBe('2027-03-01');
    expect(dodajDni('2028-02-28', 1)).toBe('2028-02-29');
    expect(dodajDni('2026-03-28', 2)).toBe('2026-03-30');
  });
});

describe('dniRoku', () => {
  it('dokleja imieniny z 29 lutego do 28 lutego tylko w roku nieprzestępnym', () => {
    expect(dniRoku('2027-02-28')).toEqual(['02-28', '02-29']);
    expect(dniRoku('2028-02-28')).toEqual(['02-28']);
    expect(dniRoku('2028-02-29')).toEqual(['02-29']);
    expect(dniRoku('2026-12-13')).toEqual(['12-13']);
  });
});

describe('najblizszaData', () => {
  it('liczy dzisiejsze imieniny jako 0 dni', () => {
    expect(najblizszaData(['12-13'], '2026-12-13')).toEqual({ data: '2026-12-13', dni: 0 });
  });

  it('wybiera najbliższą z kilku dat', () => {
    expect(najblizszaData(['03-04', '06-25', '12-13'], '2026-06-01')).toEqual({
      data: '2026-06-25',
      dni: 24,
    });
  });

  it('przechodzi na następny rok', () => {
    expect(najblizszaData(['01-01'], '2026-12-31')).toEqual({ data: '2027-01-01', dni: 1 });
    expect(najblizszaData(['12-12'], '2026-12-13')).toEqual({ data: '2027-12-12', dni: 364 });
  });

  it('przenosi 29 lutego na 28 lutego w roku nieprzestępnym', () => {
    expect(najblizszaData(['02-29'], '2027-02-27')).toEqual({ data: '2027-02-28', dni: 1 });
    expect(najblizszaData(['02-29'], '2028-02-28')).toEqual({ data: '2028-02-29', dni: 1 });
    expect(najblizszaData(['02-29'], '2027-03-01')).toEqual({ data: '2028-02-29', dni: 365 });
  });

  it('zwraca null dla pustej listy', () => {
    expect(najblizszaData([], '2026-12-13')).toBeNull();
  });
});

describe('formatowanie po polsku', () => {
  it('odmienia miesiące i podaje dzień tygodnia', () => {
    expect(formatujDzien('2026-12-13')).toBe('niedziela, 13 grudnia');
    expect(formatujDzienRoku('02-29')).toBe('29 lutego');
    expect(nazwaMiesiaca('03')).toBe('marzec');
  });
});

describe('czyPrzestepny', () => {
  it('uwzględnia lata podzielne przez 100 i 400', () => {
    expect([2024, 2026, 2000, 2100].map(czyPrzestepny)).toEqual([true, false, true, false]);
  });
});

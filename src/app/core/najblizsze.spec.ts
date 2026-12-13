import { posortujPoDacie } from './najblizsze';

const osoba = (slug: string) => ({ id: slug, slug, imie: slug, etykieta: '' });

describe('posortujPoDacie', () => {
  it('sortuje po najbliższej dacie, także przez przełom roku, a nieznane imiona daje na koniec', () => {
    const indeks = {
      jan: { imie: 'Jan', daty: ['06-24', '12-27'] },
      adam: { imie: 'Adam', daty: ['12-24'] },
      bazyli: { imie: 'Bazyli', daty: ['01-02'] },
    };
    const wynik = posortujPoDacie(
      ['brak', 'bazyli', 'jan', 'adam'].map(osoba),
      indeks,
      '2026-12-25',
    );

    expect(wynik.map(({ slug, najblizsza }) => [slug, najblizsza?.dni])).toEqual([
      ['jan', 2],
      ['bazyli', 8],
      ['adam', 364],
      ['brak', undefined],
    ]);
  });
});

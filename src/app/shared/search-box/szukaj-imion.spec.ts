import { szukajImion } from './szukaj-imion';

const INDEKS = {
  bronislaw: { imie: 'Bronisław', daty: ['08-18'] },
  lukasz: { imie: 'Łukasz', daty: ['10-18'] },
  slawa: { imie: 'Sława', daty: ['08-06'] },
  slawomir: { imie: 'Sławomir', daty: ['05-17'] },
};
const imiona = (fraza: string, limit?: number) =>
  szukajImion(INDEKS, fraza, limit).map(({ imie }) => imie);

describe('szukajImion', () => {
  it('ignoruje diakrytyki i wielkość liter', () => {
    expect(imiona('luk')).toEqual(['Łukasz']);
    expect(imiona('ŁUK')).toEqual(['Łukasz']);
  });

  it('stawia dopasowania od początku imienia na początku i przestrzega limitu', () => {
    expect(imiona('sław')).toEqual(['Sława', 'Sławomir', 'Bronisław']);
    expect(imiona('sław', 2)).toEqual(['Sława', 'Sławomir']);
  });

  it('dla pustej frazy nic nie podpowiada', () => {
    expect(imiona('  ')).toEqual([]);
  });
});

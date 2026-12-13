import { searchNames } from './search-names';

const INDEX = {
  bronislaw: { name: 'Bronisław', dates: ['08-18'] },
  lukasz: { name: 'Łukasz', dates: ['10-18'] },
  slawa: { name: 'Sława', dates: ['08-06'] },
  slawomir: { name: 'Sławomir', dates: ['05-17'] },
};
const names = (phrase: string, limit?: number) =>
  searchNames(INDEX, phrase, limit).map(({ name }) => name);

describe('searchNames', () => {
  it('ignores diacritics and letter case', () => {
    expect(names('luk')).toEqual(['Łukasz']);
    expect(names('ŁUK')).toEqual(['Łukasz']);
  });

  it('puts matches from the beginning of the name first and respects the limit', () => {
    expect(names('sław')).toEqual(['Sława', 'Sławomir', 'Bronisław']);
    expect(names('sław', 2)).toEqual(['Sława', 'Sławomir']);
  });

  it('suggests nothing for an empty phrase', () => {
    expect(names('  ')).toEqual([]);
  });
});

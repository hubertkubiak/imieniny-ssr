import { sortByNextDate } from './upcoming';

const person = (slug: string) => ({ id: slug, slug, name: slug, label: '' });

describe('sortByNextDate', () => {
  it('sorts by the next date, also across the turn of the year, and puts unknown names last', () => {
    const index = {
      jan: { name: 'Jan', dates: ['06-24', '12-27'] },
      adam: { name: 'Adam', dates: ['12-24'] },
      bazyli: { name: 'Bazyli', dates: ['01-02'] },
    };
    const result = sortByNextDate(
      ['missing', 'bazyli', 'jan', 'adam'].map(person),
      index,
      '2026-12-25',
    );

    expect(result.map(({ slug, next }) => [slug, next?.days])).toEqual([
      ['jan', 2],
      ['bazyli', 8],
      ['adam', 364],
      ['missing', undefined],
    ]);
  });
});

import { utworzSlug } from './slug';

describe('utworzSlug', () => {
  it.each([
    ['Mieczysław', 'mieczyslaw'],
    ['ŁUCJA', 'lucja'],
    ['Żaklina', 'zaklina'],
    ['Błażej', 'blazej'],
    ['Świętosława', 'swietoslawa'],
    ['ąćęłńóśźż ĄĆĘŁŃÓŚŹŻ', 'acelnoszz-acelnoszz'],
    ['  Jan Paweł ', 'jan-pawel'],
    ['', ''],
  ])('zamienia „%s” na „%s”', (imie, slug) => {
    expect(utworzSlug(imie)).toBe(slug);
  });
});

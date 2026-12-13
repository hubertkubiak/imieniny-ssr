import { createSlug } from './slug';

describe('createSlug', () => {
  it.each([
    ['Mieczysław', 'mieczyslaw'],
    ['ŁUCJA', 'lucja'],
    ['Żaklina', 'zaklina'],
    ['Błażej', 'blazej'],
    ['Świętosława', 'swietoslawa'],
    ['ąćęłńóśźż ĄĆĘŁŃÓŚŹŻ', 'acelnoszz-acelnoszz'],
    ['  Jan Paweł ', 'jan-pawel'],
    ['', ''],
  ])('turns "%s" into "%s"', (name, slug) => {
    expect(createSlug(name)).toBe(slug);
  });
});

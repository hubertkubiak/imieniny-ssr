import { dopelniacz } from './odmiana';

describe('dopelniacz', () => {
  it.each([
    ['Mieczysław', 'Mieczysława'],
    ['Maria', 'Marii'],
    ['Alicja', 'Alicji'],
    ['Maja', 'Mai'],
    ['Salomea', 'Salomei'],
    ['Monika', 'Moniki'],
    ['Ewa', 'Ewy'],
    ['Barnaba', 'Barnaby'],
    ['Jerzy', 'Jerzego'],
    ['Antoni', 'Antoniego'],
    ['Bazyli', 'Bazylego'],
    ['Marek', 'Marka'],
    ['Paweł', 'Pawła'],
    ['Wawrzyniec', 'Wawrzyńca'],
    ['Aleksander', 'Aleksandra'],
    ['Emil', 'Emila'],
    ['Beatrycze', 'Beatrycze'],
  ])('%s → %s', (imie, oczekiwane) => {
    expect(dopelniacz(imie)).toBe(oczekiwane);
  });
});

import { TestBed } from '@angular/core/testing';
import { KLUCZ_MOICH, MojeService } from './moje.service';

const KASIA = { slug: 'katarzyna', imie: 'Katarzyna', etykieta: 'Kasia z pracy' };

describe('MojeService', () => {
  beforeEach(() => localStorage.clear());

  it('dodaje i usuwa osoby, zapisując stan w localStorage', () => {
    const moje = TestBed.inject(MojeService);

    moje.dodaj(KASIA);
    expect(moje.maImie('katarzyna')).toBe(true);
    expect(JSON.parse(localStorage.getItem(KLUCZ_MOICH)!)).toEqual([
      expect.objectContaining(KASIA),
    ]);

    moje.usun(moje.osoby()[0].id);
    expect(moje.osoby()).toEqual([]);
    expect(localStorage.getItem(KLUCZ_MOICH)).toBe('[]');
  });

  it('wczytuje zapisane osoby i pomija uszkodzone wpisy', () => {
    localStorage.setItem(KLUCZ_MOICH, JSON.stringify([{ id: '1', ...KASIA }, { id: 2 }, null]));
    expect(TestBed.inject(MojeService).osoby()).toEqual([{ id: '1', ...KASIA }]);
  });

  it('odświeża stan po zmianie w innej karcie', () => {
    const moje = TestBed.inject(MojeService);
    localStorage.setItem(KLUCZ_MOICH, JSON.stringify([{ id: '1', ...KASIA }]));
    window.dispatchEvent(new StorageEvent('storage', { key: KLUCZ_MOICH }));
    expect(moje.osoby()).toHaveLength(1);
  });
});

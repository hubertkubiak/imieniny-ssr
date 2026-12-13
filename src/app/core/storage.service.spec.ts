import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

function utworz(platforma: 'browser' | 'server'): StorageService {
  TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platforma }] });
  return TestBed.inject(StorageService);
}

describe('StorageService', () => {
  beforeEach(() => localStorage.clear());

  it('na serwerze nie rzuca błędu i nie dotyka localStorage', () => {
    localStorage.setItem('klucz', '1');
    const storage = utworz('server');

    expect(storage.odczytaj('klucz')).toBeNull();
    expect(storage.zapisz('klucz', 2)).toBe(false);
    expect(() => storage.nasluchuj('klucz', () => undefined)).not.toThrow();
    expect(localStorage.getItem('klucz')).toBe('1');
  });

  it('w przeglądarce zapisuje i odczytuje wartość', () => {
    const storage = utworz('browser');

    expect(storage.zapisz('klucz', { a: 1 })).toBe(true);
    expect(storage.odczytaj('klucz')).toEqual({ a: 1 });
    expect(storage.odczytaj('brak')).toBeNull();
  });

  it('traktuje uszkodzony JSON jak brak wartości', () => {
    localStorage.setItem('klucz', '{nie json');
    expect(utworz('browser').odczytaj('klucz')).toBeNull();
  });
});

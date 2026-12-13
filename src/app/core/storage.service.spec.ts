import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

function create(platform: 'browser' | 'server'): StorageService {
  TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
  return TestBed.inject(StorageService);
}

describe('StorageService', () => {
  beforeEach(() => localStorage.clear());

  it('does not throw or touch localStorage on the server', () => {
    localStorage.setItem('key', '1');
    const storage = create('server');

    expect(storage.read('key')).toBeNull();
    expect(storage.write('key', 2)).toBe(false);
    expect(() => storage.watch('key', () => undefined)).not.toThrow();
    expect(localStorage.getItem('key')).toBe('1');
  });

  it('writes and reads a value in the browser', () => {
    const storage = create('browser');

    expect(storage.write('key', { a: 1 })).toBe(true);
    expect(storage.read('key')).toEqual({ a: 1 });
    expect(storage.read('missing')).toBeNull();
  });

  it('treats corrupted JSON as a missing value', () => {
    localStorage.setItem('key', '{not json');
    expect(create('browser').read('key')).toBeNull();
  });
});

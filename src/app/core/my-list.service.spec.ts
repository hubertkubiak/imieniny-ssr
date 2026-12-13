import { TestBed } from '@angular/core/testing';
import { MY_LIST_KEY, MyListService } from './my-list.service';

const KASIA = { slug: 'katarzyna', name: 'Katarzyna', label: 'Kasia z pracy' };

describe('MyListService', () => {
  beforeEach(() => localStorage.clear());

  it('adds and removes people, saving the state in localStorage', () => {
    const myList = TestBed.inject(MyListService);

    myList.add(KASIA);
    expect(myList.hasName('katarzyna')).toBe(true);
    expect(JSON.parse(localStorage.getItem(MY_LIST_KEY)!)).toEqual([
      expect.objectContaining(KASIA),
    ]);

    myList.remove(myList.people()[0].id);
    expect(myList.people()).toEqual([]);
    expect(localStorage.getItem(MY_LIST_KEY)).toBe('[]');
  });

  it('loads saved people and skips corrupted entries', () => {
    localStorage.setItem(MY_LIST_KEY, JSON.stringify([{ id: '1', ...KASIA }, { id: 2 }, null]));
    expect(TestBed.inject(MyListService).people()).toEqual([{ id: '1', ...KASIA }]);
  });

  it('loads entries saved with the legacy Polish keys', () => {
    const legacy = { id: '1', slug: KASIA.slug, imie: KASIA.name, etykieta: KASIA.label };
    localStorage.setItem(MY_LIST_KEY, JSON.stringify([legacy]));
    expect(TestBed.inject(MyListService).people()).toEqual([{ id: '1', ...KASIA }]);
  });

  it('refreshes the state after a change in another tab', () => {
    const myList = TestBed.inject(MyListService);
    localStorage.setItem(MY_LIST_KEY, JSON.stringify([{ id: '1', ...KASIA }]));
    window.dispatchEvent(new StorageEvent('storage', { key: MY_LIST_KEY }));
    expect(myList.people()).toHaveLength(1);
  });
});

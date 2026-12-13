import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';

/**
 * The only place that touches `localStorage`. On the server, and when the browser blocks writes
 * (e.g. private mode, quota exceeded), the methods do nothing instead of throwing.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Returns `null` when the key is missing, cannot be read, or its value is not valid JSON. */
  read(key: string): unknown {
    if (!this.isBrowser) return null;
    try {
      return JSON.parse(localStorage.getItem(key) ?? 'null');
    } catch {
      return null;
    }
  }

  /** Returns `false` when the value could not be persisted. */
  write(key: string, value: unknown): boolean {
    if (!this.isBrowser) return false;
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  /** Calls `callback` when another tab changes the value stored under the key. */
  watch(key: string, callback: () => void): void {
    if (!this.isBrowser) return;
    window.addEventListener('storage', (event) => {
      // event.key === null means localStorage.clear()
      if (event.key === key || event.key === null) callback();
    });
  }
}

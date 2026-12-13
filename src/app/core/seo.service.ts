import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ADRES_WITRYNY, NAZWA_WITRYNY } from './witryna';

export interface DaneSeo {
  tytul: string;
  opis: string;
  /** Ścieżka kanoniczna, np. `/imie/lucja`. Bez niej strona dostaje `noindex`. */
  sciezka?: string;
}

/** Ustawia tytuł, opis, Open Graph i `canonical`. Wywołuje ją każda strona. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  ustaw({ tytul, opis, sciezka }: DaneSeo): void {
    this.title.setTitle(tytul);
    this.meta.updateTag({ name: 'description', content: opis });
    this.meta.updateTag({ property: 'og:title', content: tytul });
    this.meta.updateTag({ property: 'og:description', content: opis });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:locale', content: 'pl_PL' });
    this.meta.updateTag({ property: 'og:site_name', content: NAZWA_WITRYNY });

    if (sciezka === undefined) {
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
      this.meta.removeTag('property="og:url"');
      this.canonical()?.remove();
      return;
    }
    const url = ADRES_WITRYNY + sciezka;
    this.meta.removeTag('name="robots"');
    this.meta.updateTag({ property: 'og:url', content: url });
    this.ustawCanonical(url);
  }

  private ustawCanonical(url: string): void {
    let link = this.canonical();
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }

  private canonical(): HTMLLinkElement | null {
    return this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  }
}

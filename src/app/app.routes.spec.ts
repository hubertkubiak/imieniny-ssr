import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { DzisService } from './core/dzis.service';
import { URL_INDEKSU, URL_KALENDARZA } from './core/imieniny-data.service';

const KALENDARZ = { '02-28': ['Roman'], '02-29': ['Oswald'], '03-01': ['Albin'] };
const INDEKS = { oswald: { imie: 'Oswald', daty: ['02-29'] } };

describe('trasy', () => {
  const odpowiedz: ResponseInit = {};

  beforeEach(() => {
    localStorage.clear();
    odpowiedz.status = 200;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
        { provide: DzisService, useValue: { dzis: () => '2027-02-28' } },
        { provide: RESPONSE_INIT, useValue: odpowiedz },
      ],
    });
  });

  /** Otwiera adres i odpowiada na żądania o dane, gdy tylko się pojawią. */
  async function otworz(url: string): Promise<HTMLElement> {
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();
    const nawigacja = harness.navigateByUrl(url);
    let trwa = true;
    void nawigacja.finally(() => (trwa = false));
    while (trwa) {
      http.match(URL_INDEKSU).forEach((zadanie) => zadanie.flush(INDEKS));
      http.match(URL_KALENDARZA).forEach((zadanie) => zadanie.flush(KALENDARZ));
      await new Promise((gotowe) => setTimeout(gotowe));
    }
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  }

  it('/ pokazuje dzisiejsze i jutrzejsze imiona, a 28.02 także te z 29.02', async () => {
    const strona = await otworz('/');
    const listy = [...strona.querySelectorAll('.imiona')].map((lista) => lista.textContent);

    expect(strona.querySelector('h1')?.textContent).toBe('niedziela, 28 lutego');
    expect(listy).toEqual(['RomanOswald', 'Albin']);
    expect(TestBed.inject(Title).getTitle()).toBe('Imieniny dziś: Roman, Oswald');
  });

  it('/imie/:slug pokazuje daty, licznik i dodaje do listy', async () => {
    const strona = await otworz('/imie/oswald');

    expect(TestBed.inject(Title).getTitle()).toBe('Imieniny Oswalda — kiedy?');
    expect(strona.querySelector('.daty')?.textContent?.trim()).toBe('29 lutego');
    expect(strona.querySelector('app-countdown')?.textContent).toBe('dziś!');

    const przycisk = strona.querySelector('button')!;
    przycisk.click();
    await new Promise((gotowe) => setTimeout(gotowe));
    expect(przycisk.textContent).toContain('Na Twojej liście');
  });

  it.each(['/imie/nieznane', '/imie/constructor', '/kalendarz/13', '/cokolwiek'])(
    '%s daje stronę 404 i ustawia status odpowiedzi',
    async (url) => {
      const strona = await otworz(url);
      expect(strona.querySelector('h1')?.textContent).toBe('Nie ma takiej strony');
      expect(odpowiedz.status).toBe(404);
    },
  );

  it('/kalendarz przekierowuje na bieżący miesiąc', async () => {
    await otworz('/kalendarz');
    expect(TestBed.inject(Router).url).toBe('/kalendarz/02');
  });
});

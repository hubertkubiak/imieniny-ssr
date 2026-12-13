import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RESPONSE_INIT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { TodayService } from './core/today.service';
import { CALENDAR_URL, INDEX_URL } from './core/name-day-data.service';

const CALENDAR = { '02-28': ['Roman'], '02-29': ['Oswald'], '03-01': ['Albin'] };
const INDEX = { oswald: { name: 'Oswald', dates: ['02-29'] } };

describe('routes', () => {
  const response: ResponseInit = {};

  beforeEach(() => {
    localStorage.clear();
    response.status = 200;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes, withComponentInputBinding()),
        { provide: TodayService, useValue: { today: () => '2027-02-28' } },
        { provide: RESPONSE_INIT, useValue: response },
      ],
    });
  });

  /** Opens the URL and answers data requests as soon as they appear. */
  async function open(url: string): Promise<HTMLElement> {
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create();
    const navigation = harness.navigateByUrl(url);
    let pending = true;
    void navigation.finally(() => (pending = false));
    while (pending) {
      http.match(INDEX_URL).forEach((request) => request.flush(INDEX));
      http.match(CALENDAR_URL).forEach((request) => request.flush(CALENDAR));
      await new Promise((resolve) => setTimeout(resolve));
    }
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  }

  it("/ shows today's and tomorrow's names, and on 02-28 also those from 02-29", async () => {
    const page = await open('/');
    const lists = [...page.querySelectorAll('.names')].map((list) => list.textContent);

    expect(page.querySelector('h1')?.textContent).toBe('niedziela, 28 lutego');
    expect(lists).toEqual(['RomanOswald', 'Albin']);
    expect(TestBed.inject(Title).getTitle()).toBe('Imieniny dziś: Roman, Oswald');
  });

  it('/imie/:slug shows the dates and the countdown, and adds the name to the list', async () => {
    const page = await open('/imie/oswald');

    expect(TestBed.inject(Title).getTitle()).toBe('Imieniny Oswalda — kiedy?');
    expect(page.querySelector('.dates')?.textContent?.trim()).toBe('29 lutego');
    expect(page.querySelector('app-countdown')?.textContent).toBe('dziś!');

    const button = page.querySelector('button')!;
    button.click();
    await new Promise((resolve) => setTimeout(resolve));
    expect(button.textContent).toContain('Na Twojej liście');
  });

  it.each(['/imie/nieznane', '/imie/constructor', '/kalendarz/13', '/cokolwiek'])(
    '%s renders the 404 page and sets the response status',
    async (url) => {
      const page = await open(url);
      expect(page.querySelector('h1')?.textContent).toBe('Nie ma takiej strony');
      expect(response.status).toBe(404);
    },
  );

  it('/kalendarz redirects to the current month', async () => {
    await open('/kalendarz');
    expect(TestBed.inject(Router).url).toBe('/kalendarz/02');
  });
});

import { Component, inject, RESPONSE_INIT } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../../core/seo.service';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1>Nie ma takiej strony</h1>
    <p>Ten adres nie istnieje albo tego imienia nie ma w naszym kalendarzu.</p>
    <p><a routerLink="/">Zobacz, kto ma dziś imieniny</a></p>
  `,
})
export class NotFound {
  constructor() {
    // Trasa `**` ma status 404 w app.routes.server.ts, ale nieznany slug i miesiąc
    // serwer dopasowuje do `/imie/:slug` i `/kalendarz/:miesiac`, więc ustawiamy go też tutaj.
    const odpowiedz = inject(RESPONSE_INIT, { optional: true });
    if (odpowiedz) odpowiedz.status = 404;

    inject(SeoService).ustaw({
      tytul: 'Nie ma takiej strony (404)',
      opis: 'Ten adres nie istnieje albo tego imienia nie ma w kalendarzu.',
    });
  }
}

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
    // The `**` route has the 404 status in app.routes.server.ts, but the server matches unknown slugs
    // and months to `/imie/:slug` and `/kalendarz/:month`, so the status is also set here.
    const response = inject(RESPONSE_INIT, { optional: true });
    if (response) response.status = 404;

    inject(SeoService).update({
      title: 'Nie ma takiej strony (404)',
      description: 'Ten adres nie istnieje albo tego imienia nie ma w kalendarzu.',
    });
  }
}

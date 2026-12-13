import { inject } from '@angular/core';
import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { firstValueFrom } from 'rxjs';
import { NameDayDataService } from './core/name-day-data.service';

export const serverRoutes: ServerRoute[] = [
  // "Today" changes daily, so the HTML is rendered on request.
  { path: '', renderMode: RenderMode.Server },
  {
    path: 'imie/:slug',
    renderMode: RenderMode.Prerender,
    // Unknown slugs are rendered by the server, so that it can respond with a 404 status.
    fallback: PrerenderFallback.Server,
    async getPrerenderParams() {
      const index = await firstValueFrom(inject(NameDayDataService).index$);
      return Object.keys(index).map((slug) => ({ slug }));
    },
  },
  // Just a redirect to the current month.
  { path: 'kalendarz', renderMode: RenderMode.Server },
  {
    path: 'kalendarz/:month',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Server,
    async getPrerenderParams() {
      return Array.from({ length: 12 }, (_, i) => ({ month: String(i + 1).padStart(2, '0') }));
    },
  },
  // The list lives in localStorage, so the server has nothing to render.
  { path: 'moje', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];

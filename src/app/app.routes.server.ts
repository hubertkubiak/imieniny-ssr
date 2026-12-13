import { inject } from '@angular/core';
import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { firstValueFrom } from 'rxjs';
import { ImieninyDataService } from './core/imieniny-data.service';

export const serverRoutes: ServerRoute[] = [
  // „Dziś” zmienia się codziennie, więc HTML powstaje przy żądaniu.
  { path: '', renderMode: RenderMode.Server },
  {
    path: 'imie/:slug',
    renderMode: RenderMode.Prerender,
    // Nieznane slugi renderuje serwer, żeby mógł odpowiedzieć statusem 404.
    fallback: PrerenderFallback.Server,
    async getPrerenderParams() {
      const indeks = await firstValueFrom(inject(ImieninyDataService).indeks$);
      return Object.keys(indeks).map((slug) => ({ slug }));
    },
  },
  // Samo przekierowanie na bieżący miesiąc.
  { path: 'kalendarz', renderMode: RenderMode.Server },
  {
    path: 'kalendarz/:miesiac',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Server,
    async getPrerenderParams() {
      return Array.from({ length: 12 }, (_, i) => ({ miesiac: String(i + 1).padStart(2, '0') }));
    },
  },
  // Lista żyje w localStorage, serwer nie ma czego renderować.
  { path: 'moje', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];

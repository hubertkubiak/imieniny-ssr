import { inject } from '@angular/core';
import { CanMatchFn, ResolveFn, Routes } from '@angular/router';
import { map } from 'rxjs';
import { DzisService } from './core/dzis.service';
import { ImieninyDataService } from './core/imieniny-data.service';
import { KalendarzImienin, WpisImienia } from './core/imieniny.model';

/** Nieznany slug nie pasuje do trasy, więc żądanie trafia do `**` i dostaje 404. */
const znaneImie: CanMatchFn = (_, segmenty) =>
  inject(ImieninyDataService).czyIstnieje(segmenty[1].path);

const poprawnyMiesiac: CanMatchFn = (_, segmenty) => /^(0[1-9]|1[0-2])$/.test(segmenty[1].path);

const kalendarz: ResolveFn<KalendarzImienin> = () => inject(ImieninyDataService).kalendarz$;

const wpis: ResolveFn<WpisImienia> = ({ params }) =>
  inject(ImieninyDataService).indeks$.pipe(map((indeks) => indeks[params['slug']]));

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
    resolve: { kalendarz },
  },
  {
    path: 'imie/:slug',
    canMatch: [znaneImie],
    loadComponent: () => import('./pages/imie/imie').then((m) => m.Imie),
    resolve: { wpis },
  },
  {
    path: 'kalendarz',
    pathMatch: 'full',
    redirectTo: () => `/kalendarz/${inject(DzisService).dzis().slice(5, 7)}`,
  },
  {
    path: 'kalendarz/:miesiac',
    canMatch: [poprawnyMiesiac],
    loadComponent: () => import('./pages/kalendarz/kalendarz').then((m) => m.Kalendarz),
    resolve: { kalendarz },
  },
  {
    path: 'moje',
    loadComponent: () => import('./pages/moje/moje').then((m) => m.Moje),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];

import { inject } from '@angular/core';
import { CanMatchFn, ResolveFn, Routes } from '@angular/router';
import { map } from 'rxjs';
import { NameDayDataService } from './core/name-day-data.service';
import { NameDayCalendar, NameEntry } from './core/name-day.model';
import { TodayService } from './core/today.service';

/** An unknown slug does not match the route, so the request falls through to `**` and gets a 404. */
const knownName: CanMatchFn = (_, segments) => inject(NameDayDataService).exists(segments[1].path);

const validMonth: CanMatchFn = (_, segments) => /^(0[1-9]|1[0-2])$/.test(segments[1].path);

const calendar: ResolveFn<NameDayCalendar> = () => inject(NameDayDataService).calendar$;

const entry: ResolveFn<NameEntry> = ({ params }) =>
  inject(NameDayDataService).index$.pipe(map((index) => index[params['slug']]));

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
    resolve: { calendar },
  },
  {
    path: 'imie/:slug',
    canMatch: [knownName],
    loadComponent: () => import('./pages/name-details/name-details').then((m) => m.NameDetails),
    resolve: { entry },
  },
  {
    path: 'kalendarz',
    pathMatch: 'full',
    redirectTo: () => `/kalendarz/${inject(TodayService).today().slice(5, 7)}`,
  },
  {
    path: 'kalendarz/:month',
    canMatch: [validMonth],
    loadComponent: () => import('./pages/calendar/calendar').then((m) => m.Calendar),
    resolve: { calendar },
  },
  {
    path: 'moje',
    loadComponent: () => import('./pages/my-list/my-list').then((m) => m.MyList),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];

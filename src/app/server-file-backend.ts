import {
  FetchBackend,
  HttpBackend,
  HttpEvent,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Injectable, REQUEST_CONTEXT } from '@angular/core';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { from, Observable } from 'rxjs';

/** Kontekst, który `server.ts` przekazuje do `angularApp.handle()`. */
export interface KontekstSerwera {
  folderPrzegladarki: string;
}

const PLIK_DANYCH = /^\/data\/(imieniny|imiona)\.json$/;

/** Pliki nie zmieniają się w trakcie życia procesu i są wspólne dla wszystkich żądań. */
const pliki = new Map<string, Promise<unknown>>();

/**
 * Backend `HttpClient` na serwerze: dane z `/data/` czyta z dysku, zamiast wysyłać żądanie HTTP
 * do samego siebie. Podmieniamy backend, a nie dodajemy interceptor, bo transfer cache działa
 * tuż przed backendem i interceptor by go ominął. W trakcie buildu nie ma kontekstu, więc
 * żądanie idzie zwykłym fetch, który Angular CLI obsługuje z plików w pamięci.
 */
@Injectable()
export class ServerFileBackend implements HttpBackend {
  private readonly fetchBackend = inject(FetchBackend);
  private readonly kontekst = inject(REQUEST_CONTEXT) as KontekstSerwera | null;

  handle(zadanie: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    const { pathname } = new URL(zadanie.url, 'http://localhost');
    if (!this.kontekst || !PLIK_DANYCH.test(pathname)) return this.fetchBackend.handle(zadanie);
    return from(this.odpowiedz(join(this.kontekst.folderPrzegladarki, pathname), zadanie.url));
  }

  private async odpowiedz(sciezka: string, url: string): Promise<HttpResponse<unknown>> {
    let dane = pliki.get(sciezka);
    if (!dane) {
      dane = readFile(sciezka, 'utf8').then((tekst) => JSON.parse(tekst));
      pliki.set(sciezka, dane);
      dane.catch(() => pliki.delete(sciezka));
    }
    return new HttpResponse({ body: await dane, status: 200, url });
  }
}

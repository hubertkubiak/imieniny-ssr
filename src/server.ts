import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { KontekstSerwera } from './app/server-file-backend';

const folderPrzegladarki = join(import.meta.dirname, '../browser');
/** W `ng serve` nie ma folderu z buildem, wtedy dane idą przez fetch. */
const kontekst: KontekstSerwera | undefined = existsSync(join(folderPrzegladarki, 'data'))
  ? { folderPrzegladarki }
  : undefined;

const ROK = 'public, max-age=31536000, immutable';
const DOBA = 'public, max-age=86400';
const PIEC_MINUT = 'public, max-age=300';

/** Nazwy z hashem treści (np. `main-OED5NCTO.js`) nigdy nie zmieniają zawartości. */
const PLIK_Z_HASHEM = /-[\w-]{8}\.(js|css)$/;
const STRONA_Z_PRERENDERU = /^\/(imie|kalendarz)\/[^/]+\/?$/;

const app = express();
app.disable('x-powered-by');
const angularApp = new AngularNodeAppEngine();

app.use(
  express.static(folderPrzegladarki, {
    index: false,
    redirect: false,
    setHeaders: (res, sciezka) => {
      res.setHeader('Cache-Control', PLIK_Z_HASHEM.test(basename(sciezka)) ? ROK : DOBA);
    },
  }),
);

app.use((req, res, next) => {
  angularApp
    .handle(req, kontekst)
    .then((odpowiedz) => {
      if (!odpowiedz) return next();
      odpowiedz.headers.set('Cache-Control', cacheControl(req.path, odpowiedz.status));
      return writeResponseToNodeResponse(odpowiedz, res);
    })
    .catch(next);
});

function cacheControl(sciezka: string, status: number): string {
  if (status !== 200) return 'no-cache';
  if (sciezka === '/') return PIEC_MINUT;
  // HTML wskazuje na pliki z hashem, więc rok w cache zepsułby stronę po wdrożeniu nowej wersji.
  return STRONA_Z_PRERENDERU.test(sciezka) ? DOBA : 'no-cache';
}

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Serwer działa: http://localhost:${port}`);
  });
}

/** Używany przez Angular CLI (dev server i build). */
export const reqHandler = createNodeRequestHandler(app);

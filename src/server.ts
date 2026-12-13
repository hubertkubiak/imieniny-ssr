import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { existsSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { ServerContext } from './app/server-file-backend';

const browserFolder = join(import.meta.dirname, '../browser');
/** There is no build folder in `ng serve`, so the data goes through fetch there. */
const context: ServerContext | undefined = existsSync(join(browserFolder, 'data'))
  ? { browserFolder }
  : undefined;

const ONE_YEAR = 'public, max-age=31536000, immutable';
const ONE_DAY = 'public, max-age=86400';
const FIVE_MINUTES = 'public, max-age=300';

/** Files with a content hash in the name (e.g. `main-OED5NCTO.js`) never change. */
const HASHED_FILE = /-[\w-]{8}\.(js|css)$/;
const PRERENDERED_PAGE = /^\/(imie|kalendarz)\/[^/]+\/?$/;

const app = express();
app.disable('x-powered-by');
const angularApp = new AngularNodeAppEngine();

app.use(
  express.static(browserFolder, {
    index: false,
    redirect: false,
    setHeaders: (res, path) => {
      res.setHeader('Cache-Control', HASHED_FILE.test(basename(path)) ? ONE_YEAR : ONE_DAY);
    },
  }),
);

app.use((req, res, next) => {
  angularApp
    .handle(req, context)
    .then((response) => {
      if (!response) return next();
      response.headers.set('Cache-Control', cacheControl(req.path, response.status));
      return writeResponseToNodeResponse(response, res);
    })
    .catch(next);
});

function cacheControl(path: string, status: number): string {
  if (status !== 200) return 'no-cache';
  if (path === '/') return FIVE_MINUTES;
  // The HTML points to hashed files, so a one-year cache would break the page after a new release.
  return PRERENDERED_PAGE.test(path) ? ONE_DAY : 'no-cache';
}

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Server running: http://localhost:${port}`);
  });
}

/** Used by the Angular CLI (dev server and build). */
export const reqHandler = createNodeRequestHandler(app);

import { FetchBackend, HttpEvent, HttpRequest, HttpResponse } from '@angular/common/http';
import { inject, Injectable, REQUEST_CONTEXT } from '@angular/core';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { from, Observable } from 'rxjs';

/** The context that `server.ts` passes to `angularApp.handle()`. */
export interface ServerContext {
  browserFolder: string;
}

const DATA_FILE = /^\/data\/(imieniny|names)\.json$/;

/** The files do not change during the life of the process and are shared by all requests. */
const files = new Map<string, Promise<unknown>>();

/**
 * The `HttpClient` backend on the server: reads `/data/` from disk instead of sending an HTTP
 * request to itself. It replaces the backend rather than adding an interceptor, because the
 * transfer cache runs right before the backend and an interceptor would bypass it. There is no
 * context during the build and in `ng serve`, so the request goes through a regular fetch, which
 * the Angular CLI handles.
 */
@Injectable()
export class ServerFileBackend extends FetchBackend {
  private readonly context = inject(REQUEST_CONTEXT) as ServerContext | null;

  override handle(request: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (!this.context || !DATA_FILE.test(pathname)) return super.handle(request);
    return from(this.respond(join(this.context.browserFolder, pathname), request.url));
  }

  private async respond(path: string, url: string): Promise<HttpResponse<unknown>> {
    let data = files.get(path);
    if (!data) {
      data = readFile(path, 'utf8').then((text) => JSON.parse(text));
      files.set(path, data);
      data.catch(() => files.delete(path));
    }
    return new HttpResponse({ body: await data, status: 200, url });
  }
}

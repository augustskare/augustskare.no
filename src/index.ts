import { createHtmlResponse } from "remix/response/html";
import type { SafeHtml } from "remix/html-template";
import { createRouter } from "remix/router";

import { fetchBookRecords } from "./utils/atproto";
import { toShelf } from "./utils/shelf";
import { route, get } from "remix/routes";

import home from "./routes/home";
import bookshelf from "./routes/bookshelf";

export const routes = route({
  home: get("/"),
  bookshelf: get("/bookshelf"),
});

export const router = createRouter();

router.map(routes, {
  actions: {
    home: () => htmlResponse(home),
    bookshelf: async () => {
      const shelf = toShelf(await fetchBookRecords());
      return htmlResponse(
        bookshelf([
          { title: "Currently reading", books: shelf.reading },
          ...shelf.years.map((e) => ({ title: e.year, books: e.books })),
        ]),
        // The shelf changes when a book is finished; an hour at the edge is fresh enough.
        "public, max-age=60, s-maxage=3600",
      );
    },
  },
});

function htmlResponse(body: SafeHtml, cacheControl = "public, max-age=60, s-maxage=31536000") {
  return createHtmlResponse(body, { headers: { "cache-control": cacheControl } });
}

/**
 * Worker responses are not cached by the CDN on their own. Without this every
 * /bookshelf view waits on plc.directory and one or more PDS pages. The Cache API
 * honours the response's s-maxage (an hour). It is a no-op on workers.dev.
 */
async function cached(request: Request, ctx: ExecutionContext): Promise<Response> {
  // Only /bookshelf: the Cache API is not purged on deploy, so caching the
  // year-long home page here would pin old markup after a release.
  if (request.method !== "GET" || new URL(request.url).pathname !== "/bookshelf") {
    return router.fetch(request);
  }

  const cache = caches.default;
  const hit = await cache.match(request);
  if (hit) return hit;

  const response = await router.fetch(request);
  if (response.ok) ctx.waitUntil(cache.put(request, response.clone()));
  return response;
}

export default {
  fetch(request: Request, _env: unknown, ctx: ExecutionContext): Promise<Response> {
    return cached(request, ctx);
  },
};

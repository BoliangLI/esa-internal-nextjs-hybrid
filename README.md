# ESA Next.js Hybrid Rendering Template

A hybrid rendering reference template built with Next.js 16 (App Router) and React 19 for Alibaba Cloud ESA Pages (zero-config via `esa-pcg-cli`).

## Routes Included

| Route | Strategy | Mechanism |
| --- | --- | --- |
| `/` | SSG | Static overview and route matrix |
| `/routing` | App Router / RSC | Dynamic Server Component with links to `/routing/redirect` (307), `/routing/rewrite` (next.config) and `/routing/proxy` (origin Proxy forwards a request header and sets the X-Next-Demo-Proxy response header) |
| `/pages-ssr` | Pages Router | Submit a query and compare the server-generated request ID across responses from `getServerSideProps` |
| `/ssg` | SSG | Static prerender without request-time data |
| `/isr` | ISR | `use cache` and `cacheLife({ revalidate: 10 })` (time-based revalidation) |
| `/ssr` | SSR | Suspense with async `headers()` and `searchParams` |
| `/streaming` | Streaming | Staggered async Server Components wrapped in React `<Suspense>` |
| `/image` | Image | `next/image` (`/_next/image`) proxied to ESA PCG image optimization |
| `/api-demo` | API Routes | Interactive client workbench for `GET /api/time` and `POST /api/echo` |
| `/actions` | Server Actions | `"use server"` form mutations with React 19 `useActionState` and `cookies()` |

## Development

Use Node.js 22 or newer.

```bash
npm ci
npm run dev
```

## ESA PCG Build & Local Preview (Zero-Config)

```bash
npx pcg build --framework nextjs
npx pcg serve --port 3000
```

## Refresh `/revalidate`

With `cacheComponents` enabled, the server components use `"use cache"` and
`cacheLife` for a 60-second revalidation interval. The main and shared pages
declare `cacheTag("revalidate-demo")`. The control uses a separate tag.
Each page shows its own render ID and reads a cached data ID.
Each method has its own card with **Refresh by URL** and **Refresh by Tag**.
ISR probes, page checks and refresh requests use `credentials: 'same-origin'`
so the browser can send the site's access cookies.
While visible, the page checks the same URL on load and every
2 seconds. It checks immediately when you return to the tab. Manual refresh
pauses idle polling and checks the generation ID every 1.5 seconds up to 12 times.
**Age** shows the latest response header in seconds, or `—` if absent.
The active card shows the old and new generation IDs when they differ.

Each button also samples two read-only pages before and after the request.
Compare generation IDs within one 60-second cache window. Natural expiry can
also change an ID. A dash or an unavailable result is not a cache hit.

| Page | Cache-Tag | Refresh by URL | Refresh by Tag |
| --- | --- | --- | --- |
| `/revalidate` | `revalidate-demo` | changes | changes |
| `/revalidate-shared` | `revalidate-demo` | unchanged | changes |
| `/revalidate-control` | `revalidate-control` | unchanged | unchanged |


- **Next.js · next/cache** sends `POST /api/revalidate/next` with
  `{"mode":"path"}` or `{"mode":"tag"}`. The server calls
  `revalidatePath('/revalidate')` or `revalidateTag('revalidate-demo', { expire: 0 })`.
  The allowed targets are `/revalidate` and its shared tag. Protect this endpoint before production use.
- **@alicloud-esa/functions** calls `revalidateByPath('/revalidate')` or
  `revalidateByTag('revalidate-demo')` on the server. This public demo only
  accepts these two operations. Protect this endpoint before production use.
- **Webhook** prefills the editable header with `local-purge-token`. This value
  is public. Use it for `ESA_REVALIDATE_TOKEN` only on isolated demos where
  visitors may purge caches. Keep production tokens out of browser code.
  To test with curl, set `ORIGIN` and `ESA_REVALIDATE_TOKEN` in your shell.

```sh
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"paths":["/revalidate"]}'
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"tags":["revalidate-demo"]}'
```

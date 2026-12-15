# ESA Next.js Hybrid Rendering Template

A hybrid rendering reference template built with Next.js 16 (App Router) and React 19 for Alibaba Cloud ESA Pages (zero-config via `esa-pcg-cli`).

## Routes Included

| Route | Strategy | Mechanism |
| --- | --- | --- |
| `/` | SSG | Static overview and route matrix |
| `/routing` | App Router / RSC | Dynamic Server Component with links to `/routing/redirect` (307), `/routing/rewrite` (next.config) and `/routing/proxy` (origin Proxy forwards a request header and sets the X-Next-Demo-Proxy response header) |
| `/pages-ssr` | Pages Router | Submit a query and compare the server-generated request ID across responses from `getServerSideProps` |
| `/ssg` | SSG | `export const dynamic = "force-static"` |
| `/isr` | ISR | `export const revalidate = 10` (time-based revalidation) |
| `/ssr` | SSR | `export const dynamic = "force-dynamic"`, async `headers()` and `searchParams` |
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

The page has a 60-second TTL and one application tag, `revalidate-demo`.
Each method has its own card with **Refresh by URL** and **Refresh by Tag**.
The page checks the same URL without cookies on load and during refresh.
**Age** shows the latest response header in seconds, or `—` if absent.
The active card shows the old and new generation IDs when they differ.

- **Next.js · next/cache** sends `POST /api/revalidate/next` with
  `{"mode":"path"}` or `{"mode":"tag"}`. The server calls
  `revalidatePath('/revalidate')` or `revalidateTag('revalidate-demo', { expire: 0 })`.
  Only the demo page and its tag can be invalidated. Protect this endpoint before production use.
- **@alicloud-esa/functions** calls `revalidateByPath('/revalidate')` or
  `revalidateByTag('revalidate-demo')` on the server. This public demo only
  accepts these two operations. Protect this endpoint before production use.
- **Webhook** requires a server-side `ESA_REVALIDATE_TOKEN`. Enter it only
  on a trusted deployment over HTTPS. To call from a trusted process, set
  `ORIGIN` to the site origin and run either command below.

```sh
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"paths":["/revalidate"]}'
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"tags":["revalidate-demo"]}'
```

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

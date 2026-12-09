import type { GetServerSideProps, InferGetServerSidePropsType } from "next";
import Head from "next/head";
import { T } from "../app/i18n/LocaleProvider";

export const getServerSideProps = (async ({ query, res }) => {
  res.setHeader("Cache-Control", "private, no-store");
  return { props: {
    value: typeof query.value === "string" ? query.value.slice(0, 80) : "",
    requestId: crypto.randomUUID(),
  } };
}) satisfies GetServerSideProps;

export default function PagesSsr({ value, requestId }: InferGetServerSidePropsType<typeof getServerSideProps>) {
  return (
    <article className="space-y-5">
      <Head><title>Pages Router · ESA Next.js</title></Head>
      <h1 className="text-2xl font-semibold"><T k="routing.pages" /></h1>
      <p><T k="routing.pagesHelp" /></p>
      <p><T k="routing.request" /> · <code data-pages-request>{requestId}</code></p>
      <p><T k="routing.query" /> · <output>{value}</output></p>
      <form method="get" action="/pages-ssr" className="flex items-end gap-3">
        <label className="grid gap-1"><T k="routing.query" /><input className="rounded-sm border px-2 py-1" name="value" maxLength={80} defaultValue={value} /></label>
        <button className="rounded-sm border px-3 py-1" type="submit"><T k="routing.refresh" /></button>
      </form>
      <a className="text-[var(--accent)] underline" href="/routing"><T k="routing.title" /></a>
    </article>
  );
}

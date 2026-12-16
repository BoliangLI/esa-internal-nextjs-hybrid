import { unstable_cache } from 'next/cache';

export const revalidate = 60;

const snapshot = unstable_cache(
  async () => crypto.randomUUID().slice(0, 8),
  ['revalidate-control'],
  { tags: ['revalidate-control'], revalidate: 60 }
);

export default async function ScopePage() {
  const dataId = await snapshot();
  const id = crypto.randomUUID().slice(0, 8);
  return (
    <section className="space-y-4 border-t-2 pt-5" data-isr-generation-id={id} data-cache-data-id={dataId}>
      <a className="underline" href="/revalidate">← Revalidate</a>
      <h1 className="text-xl font-semibold">Cache-Tag · revalidate-control</h1>
      <p>Generation ID · <code>{id}</code></p>
      <p>Data ID · <code>{dataId}</code></p>
    </section>
  );
}

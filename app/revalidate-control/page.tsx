import { cacheLife, cacheTag } from 'next/cache';
import { readSnapshot } from '../revalidate/snapshot';

export default async function ScopePage() {
  'use cache';
  cacheLife({ revalidate: 60, expire: 600 });
  cacheTag('revalidate-control');

  const dataId = await readSnapshot('revalidate-control');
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

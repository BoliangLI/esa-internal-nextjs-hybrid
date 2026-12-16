import { cacheLife, cacheTag } from 'next/cache';
import { RevalidateWorkbench } from './RevalidateWorkbench';
import { readSnapshot } from './snapshot';

export const metadata = { title: 'Revalidate' };

export default async function RevalidatePage() {
  'use cache';
  cacheLife({ revalidate: 60, expire: 600 });
  cacheTag('revalidate-demo');

  const dataId = await readSnapshot('revalidate-demo');
  return <RevalidateWorkbench dataId={dataId} generationId={crypto.randomUUID().slice(0, 8)} generatedAt={new Date().toISOString()} />;
}

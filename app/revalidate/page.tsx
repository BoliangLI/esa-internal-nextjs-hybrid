import { unstable_cache } from 'next/cache';
import { RevalidateWorkbench } from './RevalidateWorkbench';

export const metadata = { title: 'Revalidate' };
export const revalidate = 60;

// A tagged read associates this route with the same business tag.
const getDemo = unstable_cache(
  async () => crypto.randomUUID().slice(0, 8),
  ['revalidate-demo'],
  { tags: ['revalidate-demo'], revalidate: 60 }
);

export default async function RevalidatePage() {
  const dataId = await getDemo();
  return <RevalidateWorkbench dataId={dataId} generationId={crypto.randomUUID().slice(0, 8)} generatedAt={new Date().toISOString()} />;
}

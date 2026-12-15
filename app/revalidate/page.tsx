import { unstable_cache } from 'next/cache';
import { RevalidateWorkbench } from './RevalidateWorkbench';

export const metadata = { title: 'Revalidate' };
export const revalidate = 60;

// A tagged read associates this route with the same business tag.
const getDemo = unstable_cache(
  async () => 'revalidate-demo',
  ['revalidate-demo'],
  { tags: ['revalidate-demo'], revalidate: 60 }
);

export default async function RevalidatePage() {
  await getDemo();
  return <RevalidateWorkbench generationId={crypto.randomUUID().slice(0, 8)} generatedAt={new Date().toISOString()} />;
}

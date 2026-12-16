import { cacheLife, cacheTag } from 'next/cache';

export async function readSnapshot(tag: string) {
  'use cache';
  cacheLife({ revalidate: 60, expire: 600 });
  cacheTag(tag);
  return crypto.randomUUID().slice(0, 8);
}

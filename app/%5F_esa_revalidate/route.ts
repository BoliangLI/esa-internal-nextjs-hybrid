import { timingSafeEqual } from 'node:crypto';
import { revalidateByPath, revalidateByTag } from '@alicloud-esa/functions';

// Expose the same POST contract as the other examples, scoped to this page.
export async function POST(request: Request) {
  const expected = process.env.ESA_REVALIDATE_TOKEN;
  if (!expected) return new Response(null, { status: 404 });
  const supplied = Buffer.from(request.headers.get('x-revalidate-token') ?? '');
  const secret = Buffer.from(expected);
  if (supplied.length !== secret.length || !timingSafeEqual(supplied, secret)) {
    return new Response(null, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  const path = Array.isArray(body?.paths) && body.paths.length === 1 && body.paths[0] === '/revalidate' && !body.tags;
  const tag = Array.isArray(body?.tags) && body.tags.length === 1 && body.tags[0] === 'revalidate-demo' && !body.paths;
  if (!path && !tag) return new Response(null, { status: 400 });
  const result = path ? await revalidateByPath('/revalidate') : await revalidateByTag('revalidate-demo');
  return Response.json(result, { headers: { 'Cache-Control': 'no-store' } });
}

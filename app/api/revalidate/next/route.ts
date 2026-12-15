import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (body?.mode === 'path') {
    revalidatePath('/revalidate');
  } else if (body?.mode === 'tag') {
    revalidateTag('revalidate-demo', { expire: 0 });
  } else {
    return Response.json({ error: 'Expected path or tag' }, { status: 400 });
  }

  return Response.json({ ok: true }, { headers: { 'Cache-Control': 'private, no-store' } });
}

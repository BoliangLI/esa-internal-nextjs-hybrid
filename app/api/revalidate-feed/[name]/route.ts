import {
  getControlData,
  getSharedCatalog,
  getSharedPricing,
} from "../../../revalidate/cache-data";

export const dynamic = "force-dynamic";

const FEED_TAGS: Record<string, string[]> = {
  catalog: ["rev-shared", "rev-group-a", "rev-data"],
  pricing: ["rev-shared", "rev-group-b", "rev-data"],
  query: ["rev-shared", "rev-qs", "rev-data"],
  control: ["rev-control"],
};

export async function GET(
  request: Request,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  const tags = FEED_TAGS[name];
  if (!tags) {
    return Response.json(
      { error: `Unknown feed: ${name}` },
      { status: 404, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams.entries());
  const block =
    name === "catalog"
      ? await getSharedCatalog()
      : name === "pricing"
        ? await getSharedPricing()
        : name === "control"
          ? await getControlData()
          : null;

  const generationId = crypto.randomUUID().slice(0, 8);
  const generatedAt = new Date().toISOString();

  return Response.json(
    {
      feed: name,
      generationId,
      generatedAt,
      dataBlockId: block?.generationId ?? null,
      dataBlockAt: block?.generatedAt ?? null,
      query,
      tags,
    },
    {
      headers: {
        "Cache-Control":
          "public, max-age=0, s-maxage=60, stale-while-revalidate=120",
        "CDN-Cache-Control": "public, max-age=60, stale-while-revalidate=120",
        "Cache-Tag": tags.join(", "),
      },
    }
  );
}

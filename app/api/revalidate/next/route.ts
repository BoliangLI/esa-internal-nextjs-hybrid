import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    mode?:
      | "path"
      | "layout"
      | "tag-immediate"
      | "tag-swr"
      | "batch-tags"
      | "batch-paths";
    path?: string;
    paths?: string[];
    tag?: string;
    tags?: string[];
  };

  const mode = body.mode ?? "tag-immediate";
  const tag = (body.tag || "revalidate-demo").trim();
  const tags = (
    Array.isArray(body.tags) && body.tags.length > 0 ? body.tags : [tag]
  )
    .map((item) => String(item).trim())
    .filter(Boolean);
  const targetPath = (body.path || "/revalidate").trim();
  const paths = (
    Array.isArray(body.paths) && body.paths.length > 0
      ? body.paths
      : [targetPath]
  )
    .map((item) => String(item).trim())
    .filter(Boolean);

  if (mode === "layout") {
    revalidatePath(targetPath, "layout");
  } else if (mode === "path") {
    // Concrete URLs use their own cache tag. The "page" type targets a route pattern.
    revalidatePath(targetPath);
  } else if (mode === "batch-paths") {
    for (const p of paths) {
      revalidatePath(p);
    }
  } else if (mode === "batch-tags") {
    for (const t of tags) {
      revalidateTag(t, { expire: 0 });
    }
  } else if (mode === "tag-swr") {
    revalidateTag(tag, "max");
  } else {
    revalidateTag(tag, { expire: 0 });
  }

  return Response.json(
    {
      ok: true,
      method: "next/cache",
      mode,
      target:
        mode === "batch-paths"
          ? paths
          : mode === "batch-tags"
            ? tags
            : mode === "path" || mode === "layout"
              ? targetPath
              : tag,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    }
  );
}

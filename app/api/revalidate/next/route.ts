import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    mode?: "path" | "tag-immediate" | "tag-swr";
    path?: string;
    tag?: string;
  };

  const mode = body.mode ?? "tag-immediate";
  const tag = (body.tag || "revalidate-demo").trim();
  const targetPath = (body.path || "/revalidate").trim();

  if (mode === "path") {
    revalidatePath(targetPath);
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
      target: mode === "path" ? targetPath : tag,
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    }
  );
}

"use server";

import { revalidatePath, updateTag } from "next/cache";

export async function updateDemoTagAction(tag = "revalidate-demo") {
  updateTag(tag);
  return {
    ok: true,
    method: "next/cache (Server Action)",
    mode: "updateTag",
    target: tag,
    timestamp: new Date().toISOString(),
  };
}

export async function revalidateDemoPathAction(
  targetPath = "/revalidate",
  type: "page" | "layout" = "page"
) {
  if (type === "layout") {
    revalidatePath(targetPath, "layout");
  } else {
    revalidatePath(targetPath);
  }
  return {
    ok: true,
    method: "next/cache (Server Action)",
    mode: type === "layout" ? "revalidatePath(layout)" : "revalidatePath(page)",
    target: targetPath,
    timestamp: new Date().toISOString(),
  };
}

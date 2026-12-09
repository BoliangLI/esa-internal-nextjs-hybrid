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

export async function revalidateDemoPathAction(targetPath = "/revalidate") {
  revalidatePath(targetPath);
  return {
    ok: true,
    method: "next/cache (Server Action)",
    mode: "revalidatePath",
    target: targetPath,
    timestamp: new Date().toISOString(),
  };
}

import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { ElapsedClock } from "../components/ElapsedClock";
import { IsrHeadersInspector } from "../isr/IsrHeadersInspector";
import { RevalidateWorkbench } from "./RevalidateWorkbench";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Revalidate · On-Demand ISR Test",
};

const getTaggedSnapshot = unstable_cache(
  async () => ({
    dataGeneratedAt: new Date().toISOString(),
    dataGenerationId: crypto.randomUUID().slice(0, 8),
  }),
  ["revalidate-demo-data"],
  { tags: ["revalidate-demo"], revalidate: 60 }
);

export default async function RevalidatePage() {
  const pageGeneratedAt = new Date().toISOString();
  const pageGenerationId = crypto.randomUUID().slice(0, 8);
  const tagged = await getTaggedSnapshot();

  return (
    <div className="space-y-8">
      <header className="border-t-2 border-[var(--ink)] pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xs border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-medium text-orange-800">
            ISR · 60s TTL · On-Demand Revalidate
          </span>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            tag: revalidate-demo · path: /revalidate
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--ink)]">
          On-Demand Cache Revalidation (Next.js)
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-secondary)]">
          This ISR route stays cached for 60 seconds and binds a tagged{" "}
          <code className="font-mono text-xs">unstable_cache</code> entry (
          <code className="font-mono text-xs">revalidate-demo</code>). Use the
          workbench below to trigger every supported Next.js invalidation method
          and inspect both page-level and tag-level snapshot regeneration.
        </p>
      </header>

      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        data-isr-generated-at={pageGeneratedAt}
        data-isr-generation-id={pageGenerationId}
        data-isr-data-id={tagged.dataGenerationId}
      >
        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Page Snapshot (UTC)
          </div>
          <div className="mt-1.5 font-mono text-xs font-semibold text-[var(--ink)]">
            {pageGeneratedAt}
          </div>
        </div>
        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Page Generation ID
          </div>
          <div className="mt-1.5 font-mono text-sm font-semibold text-[var(--accent)]">
            {pageGenerationId}
          </div>
        </div>
        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Tagged Data ID (revalidate-demo)
          </div>
          <div className="mt-1.5 font-mono text-sm font-semibold text-emerald-700">
            {tagged.dataGenerationId}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
            {tagged.dataGeneratedAt}
          </div>
        </div>
        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Cache Policy
          </div>
          <div className="mt-1.5 font-mono text-xs font-semibold text-[var(--ink)]">
            60s TTL · tag: revalidate-demo
          </div>
        </div>
      </section>

      <ElapsedClock generatedAt={pageGeneratedAt} revalidateSeconds={60} />

      <RevalidateWorkbench />

      <IsrHeadersInspector targetPath="/revalidate" />
    </div>
  );
}

import type { Metadata } from "next";
import { ElapsedClock } from "../components/ElapsedClock";
import { IsrHeadersInspector } from "../isr/IsrHeadersInspector";
import {
  getControlData,
  getSharedCatalog,
  getSharedPricing,
} from "./cache-data";
import { RevalidateWorkbench } from "./RevalidateWorkbench";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Revalidate · Complex Multi-Node ISR Matrix",
};

export default async function RevalidatePage() {
  const pageGeneratedAt = new Date().toISOString();
  const pageGenerationId = crypto.randomUUID().slice(0, 8);
  const [catalog, pricing, control] = await Promise.all([
    getSharedCatalog(),
    getSharedPricing(),
    getControlData(),
  ]);

  return (
    <div className="space-y-8">
      <header className="border-t-2 border-[var(--ink)] pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xs border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-medium text-orange-800">
            ISR · 60s TTL · Complex Multi-Node Topology
          </span>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            shared: rev-shared · groups: rev-group-a / rev-group-b · control:
            rev-control
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--ink)]">
          Complex On-Demand Cache Revalidation (Next.js)
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-secondary)]">
          Multi-node ISR graph binding one shared tag (
          <code className="font-mono text-xs">rev-shared</code>) across multiple{" "}
          <code className="font-mono text-xs">unstable_cache</code> data blocks,
          multiple routes (
          <code className="font-mono text-xs">/revalidate</code>,{" "}
          <code className="font-mono text-xs">/revalidate/alpha</code>,{" "}
          <code className="font-mono text-xs">/revalidate/beta</code>), cached
          JSON feeds (including QueryString variants), and an isolated control
          group (<code className="font-mono text-xs">rev-control</code>).
        </p>
      </header>

      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        data-isr-generated-at={pageGeneratedAt}
        data-isr-generation-id={pageGenerationId}
        data-isr-data-id={catalog.generationId}
        data-isr-catalog-id={catalog.generationId}
        data-isr-pricing-id={pricing.generationId}
        data-isr-control-id={control.generationId}
      >
        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Hub Page Generation ID
          </div>
          <div className="mt-1.5 font-mono text-sm font-semibold text-[var(--accent)]">
            {pageGenerationId}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
            {pageGeneratedAt}
          </div>
        </div>
        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Catalog Block (rev-shared · rev-group-a)
          </div>
          <div className="mt-1.5 font-mono text-sm font-semibold text-emerald-700">
            {catalog.generationId}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
            {catalog.generatedAt}
          </div>
        </div>
        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Pricing Block (rev-shared · rev-group-b)
          </div>
          <div className="mt-1.5 font-mono text-sm font-semibold text-blue-700">
            {pricing.generationId}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
            {pricing.generatedAt}
          </div>
        </div>
        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Control Block (rev-control only)
          </div>
          <div className="mt-1.5 font-mono text-sm font-semibold text-slate-700">
            {control.generationId}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
            {control.generatedAt}
          </div>
        </div>
      </section>

      <ElapsedClock
        generatedAt={pageGeneratedAt}
        generationId={pageGenerationId}
        revalidateSeconds={60}
      />

      <RevalidateWorkbench />

      <IsrHeadersInspector targetPath="/revalidate" />
    </div>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ElapsedClock } from "../../components/ElapsedClock";
import { IsrHeadersInspector } from "../../isr/IsrHeadersInspector";
import {
  getControlData,
  getSharedCatalog,
  getSharedPricing,
  getSlugItem,
} from "../cache-data";

export const revalidate = 60;

const VALID_SLUGS = ["alpha", "beta", "control"] as const;
type Slug = (typeof VALID_SLUGS)[number];

export function generateStaticParams() {
  return VALID_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `Revalidate · /revalidate/${slug}`,
  };
}

export default async function RevalidateSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!VALID_SLUGS.includes(slug as Slug)) {
    notFound();
  }

  const pageGeneratedAt = new Date().toISOString();
  const pageGenerationId = crypto.randomUUID().slice(0, 8);
  const item = await getSlugItem(slug);
  const secondary =
    slug === "alpha"
      ? await getSharedCatalog()
      : slug === "beta"
        ? await getSharedPricing()
        : null;
  const control = await getControlData();

  return (
    <div className="space-y-6">
      <header className="border-t-2 border-[var(--ink)] pt-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xs border border-orange-200 bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-medium text-orange-800">
            ISR · 60s TTL · Detail Node ({slug})
          </span>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            tags: {item.tags.join(", ")}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--ink)]">
          Revalidate Topology Node: /revalidate/{slug}
        </h1>
      </header>

      <section
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        data-isr-generated-at={pageGeneratedAt}
        data-isr-generation-id={pageGenerationId}
        data-isr-data-id={item.generationId}
        data-isr-item-id={item.generationId}
        data-isr-catalog-id={slug === "alpha" ? secondary?.generationId : undefined}
        data-isr-pricing-id={slug === "beta" ? secondary?.generationId : undefined}
        data-isr-control-id={control.generationId}
      >
        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Page Generation ID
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
            Item Data ({item.key})
          </div>
          <div className="mt-1.5 font-mono text-sm font-semibold text-emerald-700">
            {item.generationId}
          </div>
          <div className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
            {item.tags.join(", ")}
          </div>
        </div>

        {secondary ? (
          <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              Shared Feed ({secondary.key})
            </div>
            <div className="mt-1.5 font-mono text-sm font-semibold text-blue-700">
              {secondary.generationId}
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-[var(--ink-muted)]">
              {secondary.tags.join(", ")}
            </div>
          </div>
        ) : (
          <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              Isolation Role
            </div>
            <div className="mt-1.5 font-mono text-xs font-semibold text-[var(--ink)]">
              Control Group (rev-control only)
            </div>
          </div>
        )}

        <div className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
            Control Block (rev-control)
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

      <IsrHeadersInspector targetPath={`/revalidate/${slug}`} />
    </div>
  );
}

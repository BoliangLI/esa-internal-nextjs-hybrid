"use client";

import { useCallback, useState } from "react";
import { useLocale } from "../i18n/LocaleProvider";
import { revalidateDemoPathAction, updateDemoTagAction } from "./actions";

interface ActionRecord {
  id: number;
  label: string;
  endpoint: string;
  status: number;
  ok: boolean;
  latencyMs: number;
  at: string;
  payload: unknown;
}

interface MatrixNodeDef {
  id: string;
  label: string;
  url: string;
  kind: "html" | "json";
  tags: string;
}

interface MatrixSnapshot {
  url: string;
  status: number;
  generationId: string | null;
  extraIds: string | null;
  cacheStatus: string | null;
  age: string | null;
  changed: boolean | null;
}

const MATRIX_NODES: MatrixNodeDef[] = [
  {
    id: "hub",
    label: "Hub Page",
    url: "/revalidate",
    kind: "html",
    tags: "revalidate-demo, rev-shared, rev-group-a, rev-group-b, rev-control",
  },
  {
    id: "alpha",
    label: "Detail Alpha",
    url: "/revalidate/alpha",
    kind: "html",
    tags: "rev-shared, rev-group-a, rev-item-alpha",
  },
  {
    id: "beta",
    label: "Detail Beta",
    url: "/revalidate/beta",
    kind: "html",
    tags: "rev-shared, rev-group-b, rev-item-beta",
  },
  {
    id: "control",
    label: "Control Page",
    url: "/revalidate/control",
    kind: "html",
    tags: "rev-control (isolated)",
  },
  {
    id: "feed-catalog",
    label: "Feed Catalog",
    url: "/api/revalidate-feed/catalog",
    kind: "json",
    tags: "rev-shared, rev-group-a, rev-data",
  },
  {
    id: "feed-pricing",
    label: "Feed Pricing",
    url: "/api/revalidate-feed/pricing",
    kind: "json",
    tags: "rev-shared, rev-group-b, rev-data",
  },
  {
    id: "feed-qs-cn",
    label: "Feed Query (cn)",
    url: "/api/revalidate-feed/query?region=cn&v=1",
    kind: "json",
    tags: "rev-shared, rev-qs, rev-data",
  },
  {
    id: "feed-qs-us",
    label: "Feed Query (us)",
    url: "/api/revalidate-feed/query?region=us&v=2",
    kind: "json",
    tags: "rev-shared, rev-qs, rev-data",
  },
  {
    id: "feed-control",
    label: "Feed Control",
    url: "/api/revalidate-feed/control",
    kind: "json",
    tags: "rev-control (isolated)",
  },
];

export function RevalidateWorkbench() {
  const { locale } = useLocale();
  const isZh = locale === "zh";
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [autoProbe, setAutoProbe] = useState(true);
  const [logs, setLogs] = useState<ActionRecord[]>([]);
  const [matrixProbing, setMatrixProbing] = useState(false);
  const [matrix, setMatrix] = useState<Record<string, MatrixSnapshot>>({});

  function pushLog(entry: Omit<ActionRecord, "id" | "at">) {
    setLogs((prev) =>
      [
        {
          ...entry,
          id: (prev[0]?.id ?? 0) + 1,
          at: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 12)
    );
  }

  const probeAllNodes = useCallback(async () => {
    setMatrixProbing(true);
    try {
      const entries = await Promise.all(
        MATRIX_NODES.map(async (node) => {
          const res = await fetch(node.url, {
            method: "GET",
            cache: "no-store",
            credentials: "same-origin",
          });
          const text = await res.text();
          let generationId: string | null = null;
          let extraIds: string | null = null;
          if (node.kind === "json") {
            try {
              const json = JSON.parse(text) as {
                generationId?: string;
                dataBlockId?: string | null;
              };
              generationId = json.generationId ?? null;
              extraIds = json.dataBlockId ? `block:${json.dataBlockId}` : null;
            } catch {
              // ignore parse failure
            }
          } else {
            generationId =
              text.match(/data-isr-generation-id="([^"]+)"/)?.[1] ?? null;
            const parts: string[] = [];
            const cat = text.match(/data-isr-catalog-id="([^"]+)"/)?.[1];
            const pri = text.match(/data-isr-pricing-id="([^"]+)"/)?.[1];
            const itm = text.match(/data-isr-item-id="([^"]+)"/)?.[1];
            const ctl = text.match(/data-isr-control-id="([^"]+)"/)?.[1];
            if (cat) parts.push(`cat:${cat}`);
            if (pri) parts.push(`pri:${pri}`);
            if (itm) parts.push(`item:${itm}`);
            if (ctl) parts.push(`ctl:${ctl}`);
            extraIds = parts.length > 0 ? parts.join(" ") : null;
          }
          const cacheStatus =
            [
              res.headers.get("x-site-cache-status"),
              res.headers.get("x-nextjs-cache") ??
                res.headers.get("x-esa-cache"),
            ]
              .filter(Boolean)
              .join(" / ") || null;
          return [
            node.id,
            {
              url: node.url,
              status: res.status,
              generationId,
              extraIds,
              cacheStatus,
              age: res.headers.get("age"),
            },
          ] as const;
        })
      );

      setMatrix((prev) => {
        const next: Record<string, MatrixSnapshot> = {};
        for (const [id, snap] of entries) {
          const old = prev[id];
          const changed =
            old && old.generationId && snap.generationId
              ? old.generationId !== snap.generationId ||
                old.extraIds !== snap.extraIds
              : null;
          next[id] = { ...snap, changed };
        }
        return next;
      });
    } finally {
      setMatrixProbing(false);
    }
  }, []);

  function triggerProbe() {
    if (autoProbe) {
      window.dispatchEvent(new Event("esa-isr-probe"));
      void probeAllNodes();
    }
  }

  async function invokeJson(
    key: string,
    label: string,
    endpoint: string,
    body: Record<string, unknown>
  ) {
    setBusyKey(key);
    const start = performance.now();
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const text = await res.text();
      let payload: unknown = text;
      try {
        payload = JSON.parse(text);
      } catch {
        // keep plain text
      }
      pushLog({
        label,
        endpoint,
        status: res.status,
        ok: res.ok,
        latencyMs: Math.round(performance.now() - start),
        payload,
      });
      if (res.ok) triggerProbe();
    } catch (err) {
      pushLog({
        label,
        endpoint,
        status: 0,
        ok: false,
        latencyMs: Math.round(performance.now() - start),
        payload: { error: err instanceof Error ? err.message : String(err) },
      });
    } finally {
      setBusyKey(null);
    }
  }

  async function invokeServerAction(
    key: string,
    label: string,
    fn: () => Promise<unknown>
  ) {
    setBusyKey(key);
    const start = performance.now();
    try {
      const payload = await fn();
      pushLog({
        label,
        endpoint: "Server Action",
        status: 200,
        ok: true,
        latencyMs: Math.round(performance.now() - start),
        payload,
      });
      triggerProbe();
    } catch (err) {
      pushLog({
        label,
        endpoint: "Server Action",
        status: 500,
        ok: false,
        latencyMs: Math.round(performance.now() - start),
        payload: { error: err instanceof Error ? err.message : String(err) },
      });
    } finally {
      setBusyKey(null);
    }
  }

  const latest = logs[0] ?? null;

  return (
    <section className="rounded-sm border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3.5">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
            {isZh
              ? "复杂拓扑按需刷新工作台（多页面 / 多数据 / QueryString / 批量刷新）"
              : "Complex Topology Revalidation Workbench (Multi-Page / Multi-Data / QueryString / Batch)"}
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {isZh
              ? "先点击「探测全部节点」建立基线快照，再触发下方任意单点/共享/批量刷新，观察各节点 ID 变更与对照组隔离。"
              : "Click 'Probe All Nodes' to capture baseline IDs, then trigger any single, shared, querystring, layout, or batch invalidation below."}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[var(--ink-secondary)]">
            <input
              type="checkbox"
              checked={autoProbe}
              onChange={(e) => setAutoProbe(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            {isZh ? "刷新后自动探测" : "Auto-probe"}
          </label>
          <button
            type="button"
            disabled={matrixProbing}
            onClick={() => void probeAllNodes()}
            className="cursor-pointer rounded-sm bg-[var(--accent)] px-3 py-1.5 font-mono text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {matrixProbing
              ? isZh
                ? "探测中..."
                : "Probing..."
              : isZh
                ? "探测全部 9 个节点"
                : "Probe All 9 Nodes"}
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="cursor-pointer rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
          >
            {isZh ? "刷新页面" : "Reload"}
          </button>
        </div>
      </div>

      {/* Live Multi-Node Matrix */}
      <div className="border-b border-[var(--border)] px-5 py-4">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left font-mono text-[11px]">
            <thead>
              <tr className="border-b border-[var(--border)] text-[var(--ink-muted)]">
                <th className="py-1.5 pr-3">Node</th>
                <th className="py-1.5 pr-3">URL</th>
                <th className="py-1.5 pr-3">Tags</th>
                <th className="py-1.5 pr-3">Snapshot ID</th>
                <th className="py-1.5 pr-3">Data Blocks</th>
                <th className="py-1.5 pr-3">Cache / Age</th>
                <th className="py-1.5 text-right">Delta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] text-[var(--ink-secondary)]">
              {MATRIX_NODES.map((node) => {
                const snap = matrix[node.id];
                return (
                  <tr key={node.id}>
                    <td className="whitespace-nowrap py-1.5 pr-3 font-semibold text-[var(--ink)]">
                      {node.label}
                    </td>
                    <td className="whitespace-nowrap py-1.5 pr-3">{node.url}</td>
                    <td className="py-1.5 pr-3 text-[10px] text-[var(--ink-muted)]">
                      {node.tags}
                    </td>
                    <td className="whitespace-nowrap py-1.5 pr-3 font-semibold text-[var(--accent)]">
                      {snap?.generationId ?? "--"}
                    </td>
                    <td className="whitespace-nowrap py-1.5 pr-3 text-[10px]">
                      {snap?.extraIds ?? "--"}
                    </td>
                    <td className="whitespace-nowrap py-1.5 pr-3">
                      {snap
                        ? `${snap.cacheStatus ?? "--"} / ${snap.age ?? "--"}s`
                        : "--"}
                    </td>
                    <td className="whitespace-nowrap py-1.5 text-right">
                      {snap?.changed === true ? (
                        <span className="rounded-xs bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                          REFRESHED
                        </span>
                      ) : snap?.changed === false ? (
                        <span className="text-[var(--ink-muted)]">UNCHANGED</span>
                      ) : (
                        "--"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid gap-4 p-5 lg:grid-cols-3">
        {/* 1. Native next/cache */}
        <div className="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-xs border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-medium text-blue-800">
                1 · Native next/cache
              </span>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                Tag / Page / Layout
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? "测试细粒度 Tag、共享大 Tag、单页 Path 与整棵 Layout 子树刷新。"
                : "Tests fine-grained tag, shared fan-out tag, single page path, and full layout subtree invalidation."}
            </p>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "next-group-a",
                  "next/cache · revalidateTag('rev-group-a', { expire: 0 })",
                  "/api/revalidate/next",
                  { mode: "tag-immediate", tag: "rev-group-a" }
                )
              }
              className="w-full cursor-pointer rounded-sm bg-[var(--accent)] px-3 py-1.5 text-left font-mono text-xs font-medium text-white disabled:opacity-50"
            >
              revalidateTag(&apos;rev-group-a&apos;) [Group A]
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "next-shared",
                  "next/cache · revalidateTag('rev-shared', { expire: 0 })",
                  "/api/revalidate/next",
                  { mode: "tag-immediate", tag: "rev-shared" }
                )
              }
              className="w-full cursor-pointer rounded-sm bg-[var(--ink)] px-3 py-1.5 text-left font-mono text-xs font-medium text-white disabled:opacity-50"
            >
              revalidateTag(&apos;rev-shared&apos;) [Fan-Out All]
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "next-page-beta",
                  "next/cache · revalidatePath('/revalidate/beta', 'page')",
                  "/api/revalidate/next",
                  { mode: "path", path: "/revalidate/beta" }
                )
              }
              className="w-full cursor-pointer rounded-sm border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-left font-mono text-xs font-medium text-[var(--ink)] disabled:opacity-50"
            >
              revalidatePath(&apos;/revalidate/beta&apos;, &apos;page&apos;)
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "next-layout",
                  "next/cache · revalidatePath('/revalidate', 'layout')",
                  "/api/revalidate/next",
                  { mode: "layout", path: "/revalidate" }
                )
              }
              className="w-full cursor-pointer rounded-sm border border-blue-200 bg-blue-50 px-3 py-1.5 text-left font-mono text-xs font-medium text-blue-900 disabled:opacity-50"
            >
              revalidatePath(&apos;/revalidate&apos;, &apos;layout&apos;) [Subtree]
            </button>
          </div>
        </div>

        {/* 2. Server Actions */}
        <div className="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-xs border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-medium text-indigo-800">
                2 · Server Actions
              </span>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                Next.js 16
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? "在 Server Action 中调用 updateTag（立即可见）或 revalidatePath(layout)。"
                : "Calls updateTag() and revalidatePath(layout) inside a Next.js 16 Server Action."}
            </p>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeServerAction(
                  "action-update-shared",
                  "Server Action · updateTag('rev-shared')",
                  () => updateDemoTagAction("rev-shared")
                )
              }
              className="w-full cursor-pointer rounded-sm bg-indigo-700 px-3 py-1.5 text-left font-mono text-xs font-medium text-white disabled:opacity-50"
            >
              updateTag(&apos;rev-shared&apos;)
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeServerAction(
                  "action-layout",
                  "Server Action · revalidatePath('/revalidate', 'layout')",
                  () => revalidateDemoPathAction("/revalidate", "layout")
                )
              }
              className="w-full cursor-pointer rounded-sm border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-left font-mono text-xs font-medium text-indigo-900 disabled:opacity-50"
            >
              revalidatePath(&apos;/revalidate&apos;, &apos;layout&apos;)
            </button>
          </div>
        </div>

        {/* 3. @alicloud-esa/functions (Batch + QueryString) */}
        <div className="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-xs border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800">
                3 · @alicloud-esa/functions
              </span>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                Batch &amp; QueryString
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? "测试单次批量多 Tag、批量多 URL 以及带 QueryString 的精确 URL 刷新（一次调用对应下游 1 次 /cache/refresh）。"
                : "Tests batch multi-tag, batch multi-path, and exact QueryString URL invalidation (1 call -> 1 /cache/refresh)."}
            </p>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "fn-batch-tags",
                  "@alicloud-esa/functions · revalidateByTag(['rev-group-a','rev-group-b'])",
                  "/api/revalidate/functions",
                  { mode: "tag", tags: ["rev-group-a", "rev-group-b"] }
                )
              }
              className="w-full cursor-pointer rounded-sm bg-emerald-700 px-3 py-1.5 text-left font-mono text-xs font-medium text-white disabled:opacity-50"
            >
              Batch Tags: [rev-group-a, rev-group-b]
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "fn-batch-paths",
                  "@alicloud-esa/functions · revalidateByPath([alpha, beta, catalog])",
                  "/api/revalidate/functions",
                  {
                    mode: "path",
                    paths: [
                      "/revalidate/alpha",
                      "/revalidate/beta",
                      "/api/revalidate-feed/catalog",
                    ],
                  }
                )
              }
              className="w-full cursor-pointer rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-left font-mono text-xs font-medium text-emerald-900 disabled:opacity-50"
            >
              Batch Paths: [alpha, beta, catalog]
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "fn-qs-cn",
                  "@alicloud-esa/functions · revalidateByPath('/api/revalidate-feed/query?region=cn&v=1')",
                  "/api/revalidate/functions",
                  {
                    mode: "path",
                    path: "/api/revalidate-feed/query?region=cn&v=1",
                  }
                )
              }
              className="w-full cursor-pointer rounded-sm border border-emerald-200 bg-white px-3 py-1.5 text-left font-mono text-xs font-medium text-emerald-900 disabled:opacity-50"
            >
              Query URL: /api/revalidate-feed/query?region=cn&amp;v=1
            </button>
          </div>
        </div>
      </div>

      {latest && (
        <div className="border-t border-[var(--border)] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span
                className={`rounded-xs border px-1.5 py-0.5 text-[11px] font-semibold ${
                  latest.ok
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                HTTP {latest.status || "ERR"}
              </span>
              <strong className="text-[var(--ink)]">{latest.label}</strong>
              <span className="text-[var(--ink-muted)]">
                ({latest.endpoint} · {latest.latencyMs} ms)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLogs([])}
              className="cursor-pointer font-mono text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              {isZh ? "清空日志" : "Clear log"}
            </button>
          </div>
          <pre className="mt-2.5 overflow-x-auto rounded-sm border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[11px] leading-relaxed text-[var(--ink)]">
            {JSON.stringify(latest.payload, null, 2)}
          </pre>
        </div>
      )}
    </section>
  );
}

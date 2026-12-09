"use client";

import { useState } from "react";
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

const DEMO_TAG = "revalidate-demo";
const DEMO_PATH = "/revalidate";

export function RevalidateWorkbench() {
  const { locale } = useLocale();
  const isZh = locale === "zh";
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [autoProbe, setAutoProbe] = useState(true);
  const [logs, setLogs] = useState<ActionRecord[]>([]);

  function pushLog(entry: Omit<ActionRecord, "id" | "at">) {
    setLogs((prev) => [
      {
        ...entry,
        id: (prev[0]?.id ?? 0) + 1,
        at: new Date().toISOString(),
      },
      ...prev,
    ].slice(0, 12));
  }

  function triggerProbe() {
    if (autoProbe) {
      window.dispatchEvent(new Event("esa-isr-probe"));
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
              ? "按需刷新控制台（覆盖 Next.js 全部刷新方式）"
              : "On-Demand Revalidation Workbench (All Next.js Methods)"}
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {isZh
              ? "点击任意刷新方式立即使当前 ISR 页面失效；开启自动探测后会在下方响应头面板自动发起 GET /revalidate 验证快照 ID 变更。"
              : "Trigger any invalidation method below to purge this ISR page. With auto-probe enabled, the header inspector below immediately re-fetches GET /revalidate to verify the new Snapshot ID."}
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
            onClick={() => window.location.reload()}
            className="cursor-pointer rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
          >
            {isZh ? "刷新当前页面" : "Reload Page"}
          </button>
        </div>
      </div>

      <div className="grid gap-4 p-5 lg:grid-cols-3">
        {/* 1. Native next/cache Route Handler */}
        <div className="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-xs border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-medium text-blue-800">
                1 · Native next/cache
              </span>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                Route Handler
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? "通过 Next.js 原生 next/cache API（经由 OpenNext tag-cache.mjs 写入 TableStore 并触发边缘刷新）。"
                : "Calls native Next.js next/cache APIs routed through OpenNext tag-cache.mjs to TableStore + Edge CDN purge."}
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "next-path",
                  "next/cache · revalidatePath('/revalidate')",
                  "/api/revalidate/next",
                  { mode: "path", path: DEMO_PATH }
                )
              }
              className="w-full cursor-pointer rounded-sm bg-[var(--ink)] px-3 py-2 text-left font-mono text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {busyKey === "next-path"
                ? "..."
                : `revalidatePath('${DEMO_PATH}')`}
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "next-tag-expire0",
                  "next/cache · revalidateTag('revalidate-demo', { expire: 0 })",
                  "/api/revalidate/next",
                  { mode: "tag-immediate", tag: DEMO_TAG }
                )
              }
              className="w-full cursor-pointer rounded-sm bg-[var(--accent)] px-3 py-2 text-left font-mono text-xs font-medium text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {busyKey === "next-tag-expire0"
                ? "..."
                : `revalidateTag('${DEMO_TAG}', { expire: 0 })`}
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "next-tag-swr",
                  "next/cache · revalidateTag('revalidate-demo', 'max') (SWR)",
                  "/api/revalidate/next",
                  { mode: "tag-swr", tag: DEMO_TAG }
                )
              }
              className="w-full cursor-pointer rounded-sm border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-left font-mono text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)] disabled:opacity-50"
            >
              {busyKey === "next-tag-swr"
                ? "..."
                : `revalidateTag('${DEMO_TAG}', 'max')`}
            </button>
          </div>
        </div>

        {/* 2. Native next/cache Server Actions */}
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
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? "在 \"use server\" Action 中调用 Next.js 16 新增的 updateTag（立即可见）或 revalidatePath，触发后可同步刷新页面快照。"
                : "Executes Next.js 16 updateTag() (read-your-own-writes immediate expiry) and revalidatePath() inside a Server Action."}
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeServerAction(
                  "action-update-tag",
                  "Server Action · updateTag('revalidate-demo')",
                  () => updateDemoTagAction(DEMO_TAG)
                )
              }
              className="w-full cursor-pointer rounded-sm bg-indigo-700 px-3 py-2 text-left font-mono text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {busyKey === "action-update-tag"
                ? "..."
                : `updateTag('${DEMO_TAG}')`}
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeServerAction(
                  "action-revalidate-path",
                  "Server Action · revalidatePath('/revalidate')",
                  () => revalidateDemoPathAction(DEMO_PATH)
                )
              }
              className="w-full cursor-pointer rounded-sm border border-indigo-200 bg-indigo-50 px-3 py-2 text-left font-mono text-xs font-medium text-indigo-900 transition-colors hover:border-indigo-400 disabled:opacity-50"
            >
              {busyKey === "action-revalidate-path"
                ? "..."
                : `revalidatePath('${DEMO_PATH}')`}
            </button>
          </div>
        </div>

        {/* 3. @alicloud-esa/functions */}
        <div className="flex flex-col justify-between rounded-sm border border-[var(--border)] bg-[var(--bg)] p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-xs border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-800">
                3 · @alicloud-esa/functions
              </span>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                ESA SDK
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {isZh
                ? "通过 @alicloud-esa/functions 跨框架 SDK（经由 wrapper.mjs 注册的 pcg.purgeHandler）按 Tag 或 Path 刷新 L2 + 边缘缓存。"
                : "Calls @alicloud-esa/functions helpers bridged via wrapper.mjs (pcg.purgeHandler) to purge L2 TableStore + Edge CDN."}
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "fn-tag",
                  "@alicloud-esa/functions · revalidateByTag('revalidate-demo')",
                  "/api/revalidate/functions",
                  { mode: "tag", tag: DEMO_TAG }
                )
              }
              className="w-full cursor-pointer rounded-sm bg-emerald-700 px-3 py-2 text-left font-mono text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {busyKey === "fn-tag"
                ? "..."
                : `revalidateByTag('${DEMO_TAG}')`}
            </button>
            <button
              type="button"
              disabled={busyKey !== null}
              onClick={() =>
                void invokeJson(
                  "fn-path",
                  "@alicloud-esa/functions · revalidateByPath('/revalidate')",
                  "/api/revalidate/functions",
                  { mode: "path", path: DEMO_PATH }
                )
              }
              className="w-full cursor-pointer rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-left font-mono text-xs font-medium text-emerald-900 transition-colors hover:border-emerald-400 disabled:opacity-50"
            >
              {busyKey === "fn-path"
                ? "..."
                : `revalidateByPath('${DEMO_PATH}')`}
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border)] bg-[var(--surface-subtle)] px-5 py-3 text-xs text-[var(--ink-secondary)]">
        <strong className="font-mono text-[var(--ink)]">Note:</strong>{" "}
        {isZh
          ? "Next.js 适配器使用 OpenNext tag-cache.mjs 与 wrapper.mjs 承接 next/cache 和 @alicloud-esa/functions，不额外暴露 POST /__esa_revalidate 端点。"
          : "Next.js integrates directly via OpenNext tag-cache.mjs and wrapper.mjs for next/cache and @alicloud-esa/functions, so POST /__esa_revalidate is intentionally not mounted on Next.js."}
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
          {logs.length > 1 && (
            <div className="mt-3 space-y-1 font-mono text-[11px] text-[var(--ink-muted)]">
              {logs.slice(1).map((item) => (
                <div key={item.id} className="flex flex-wrap items-center gap-2">
                  <span>#{item.id}</span>
                  <span>{item.at.slice(11, 23)}</span>
                  <span className={item.ok ? "text-emerald-700" : "text-red-700"}>
                    {item.status || "ERR"}
                  </span>
                  <span className="text-[var(--ink-secondary)]">{item.label}</span>
                  <span>{item.latencyMs} ms</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

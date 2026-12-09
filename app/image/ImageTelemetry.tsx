"use client";

import { useEffect, useState } from "react";
import { useLocale } from "../i18n/LocaleProvider";

interface Props {
  targetId: string;
  originalLabel?: string;
  originalBytes?: number;
  showRendered?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

function shortMime(mime: string | null): string {
  if (!mime) return "";
  const clean = mime.split(";")[0]?.trim().toLowerCase() ?? "";
  return clean.startsWith("image/") ? clean.slice(6).toUpperCase() : clean;
}

export function ImageTelemetry({
  targetId,
  originalLabel,
  originalBytes,
  showRendered = true,
}: Props) {
  const { t } = useLocale();
  const [info, setInfo] = useState<{
    src: string;
    natural: string | null;
    rendered: string;
    sizeSummary: string;
  } | null>(null);

  useEffect(() => {
    const img = document.getElementById(targetId) as HTMLImageElement | null;
    if (!img) return;

    let cancelled = false;
    let fetchedForUrl = "";

    const updateSize = async (raw: string, displaySrc: string) => {
      if (!displaySrc || fetchedForUrl === displaySrc) return;
      fetchedForUrl = displaySrc;

      let bytes = 0;
      let mime = "";
      let bitmapLabel: string | null = null;

      const entries = performance.getEntriesByName(
        raw,
      ) as PerformanceResourceTiming[];
      const latest = entries[entries.length - 1];
      if (latest) {
        bytes =
          latest.decodedBodySize ||
          latest.encodedBodySize ||
          latest.transferSize ||
          0;
        mime =
          (latest as PerformanceResourceTiming & { contentType?: string })
            .contentType || "";
      }

      if (displaySrc.startsWith("/")) {
        try {
          const res = await fetch(displaySrc, { cache: "force-cache" });
          if (res.ok) {
            mime = res.headers.get("content-type") || mime;
            const blob = await res.blob();
            if (blob.size > 0) {
              bytes = blob.size;
              if (typeof createImageBitmap === "function") {
                try {
                  const bitmap = await createImageBitmap(blob);
                  const bw = bitmap.width;
                  const bh = bitmap.height;
                  bitmap.close?.();
                  if (bw > 0 && bh > 0) {
                    const density =
                      img.naturalWidth > 0
                        ? Math.round((bw / img.naturalWidth) * 10) / 10
                        : 1;
                    bitmapLabel =
                      density > 1.05
                        ? `${bw} × ${bh}px (${density}× srcSet)`
                        : `${bw} × ${bh}px`;
                  }
                } catch {
                  // Keep img.naturalWidth fallback
                }
              }
            } else {
              const headerLen = Number(res.headers.get("content-length") || "0");
              if (headerLen > 0) bytes = headerLen;
            }
          }
        } catch {
          // Keep performance timing fallback
        }
      }

      if (cancelled) return;
      const parts: string[] = [];
      const fmt = shortMime(mime);
      if (fmt) parts.push(fmt);
      if (bytes > 0) {
        let sizeText = formatBytes(bytes);
        if (originalBytes && bytes < originalBytes) {
          const pct = ((1 - bytes / originalBytes) * 100).toFixed(1);
          sizeText += ` (-${pct}%)`;
        }
        parts.push(sizeText);
      }

      setInfo((prev) =>
        prev
          ? {
              ...prev,
              natural: bitmapLabel ?? prev.natural,
              sizeSummary: parts.length > 0 ? parts.join(" · ") : "--",
            }
          : prev,
      );
    };

    const read = () => {
      const current = img.currentSrc || img.getAttribute("src") || "";
      let displaySrc = current;
      try {
        const parsed = new URL(current, window.location.origin);
        if (parsed.origin === window.location.origin) {
          displaySrc = `${parsed.pathname}${parsed.search}`;
        }
      } catch {
        // Keep raw src string
      }
      const rendered =
        img.clientWidth > 0
          ? `${Math.round(img.clientWidth)} × ${Math.round(img.clientHeight)}px`
          : "--";
      setInfo((prev) => ({
        src: displaySrc,
        natural:
          prev?.src === displaySrc && prev.natural
            ? prev.natural
            : img.naturalWidth > 0
              ? `${img.naturalWidth} × ${img.naturalHeight}px`
              : null,
        rendered,
        sizeSummary: prev?.src === displaySrc ? prev.sizeSummary : "--",
      }));
      if (img.naturalWidth > 0) {
        void updateSize(current, displaySrc);
      }
    };

    if (img.complete && img.naturalWidth > 0) {
      read();
    } else {
      img.addEventListener("load", read);
    }

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (img.naturalWidth > 0) read();
          })
        : null;
    observer?.observe(img);

    return () => {
      cancelled = true;
      img.removeEventListener("load", read);
      observer?.disconnect();
    };
  }, [targetId, originalBytes]);

  if (!info) {
    return (
      <div className="mt-3 rounded-xs border border-[var(--border)] bg-[var(--bg)] px-3 py-2 font-mono text-[11px] text-[var(--ink-muted)]">
        {t("image.telemetry.waiting")}
      </div>
    );
  }

  return (
    <div className="mt-3 space-y-1.5 rounded-xs border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 font-mono text-[11px]">
      {originalLabel ? (
        <div className="flex items-start justify-between gap-2">
          <span className="shrink-0 text-[var(--ink-muted)]">
            {t("image.telemetry.original")}
          </span>
          <span className="text-[var(--ink-secondary)]">{originalLabel}</span>
        </div>
      ) : null}
      <div className="flex items-start justify-between gap-2">
        <span className="shrink-0 text-[var(--ink-muted)]">
          {t("image.telemetry.decoded")}
        </span>
        <span className="text-[var(--ink)]">
          {info.natural ?? t("image.telemetry.loading")}
        </span>
      </div>
      {showRendered ? (
        <div className="flex items-start justify-between gap-2">
          <span className="shrink-0 text-[var(--ink-muted)]">
            {t("image.telemetry.rendered")}
          </span>
          <span className="text-[var(--ink-secondary)]">{info.rendered}</span>
        </div>
      ) : null}
      <div className="flex items-start justify-between gap-2">
        <span className="shrink-0 text-[var(--ink-muted)]">
          {t("image.telemetry.size")}
        </span>
        <span className="text-[var(--ink)]">{info.sizeSummary}</span>
      </div>
      <div className="flex items-start justify-between gap-2">
        <span className="shrink-0 text-[var(--ink-muted)]">
          {t("image.telemetry.resolvedUrl")}
        </span>
        <a
          href={info.src}
          target="_blank"
          rel="noreferrer"
          className="min-w-0 truncate text-right text-[var(--accent)] hover:underline"
          title={info.src}
        >
          {info.src}
        </a>
      </div>
    </div>
  );
}

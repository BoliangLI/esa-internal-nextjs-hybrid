"use client";

import Image from "next/image";
import { useState } from "react";
import staticArchitecture from "../assets/static-architecture.png";
import { useLocale } from "../i18n/LocaleProvider";
import { ImageTelemetry } from "./ImageTelemetry";

const STATIC_ORIGINAL_BYTES = 846722;

const RESIZE_VARIANTS = [
  {
    id: "img-resize-64",
    labelKey: "image.resize.tier1" as const,
    width: 64,
    height: 40,
    sizes: "64px",
  },
  {
    id: "img-resize-256",
    labelKey: "image.resize.tier2" as const,
    width: 256,
    height: 160,
    sizes: "256px",
  },
  {
    id: "img-resize-640",
    labelKey: "image.resize.tier3" as const,
    width: 640,
    height: 400,
    sizes: "640px",
  },
];

const QUALITY_VARIANTS = [
  {
    id: "img-quality-5",
    labelKey: "image.quality.tierLow" as const,
    quality: 5,
  },
  {
    id: "img-quality-50",
    labelKey: "image.quality.tierMid" as const,
    quality: 50,
  },
  {
    id: "img-quality-95",
    labelKey: "image.quality.tierHigh" as const,
    quality: 95,
  },
];

const ACTIVE_BTN =
  "cursor-pointer rounded-xs bg-[var(--ink)] px-2.5 py-1 font-medium text-white transition-colors";
const INACTIVE_BTN =
  "cursor-pointer rounded-xs px-2.5 py-1 font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)]";

export function ImageComparisonLab() {
  const { t } = useLocale();
  const [resizeMode, setResizeMode] = useState<"actual" | "equal">("actual");
  const [zoomQuality, setZoomQuality] = useState(false);

  return (
    <>
      <section className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {t("image.resize.eyebrow")}
            </span>
            <h2 className="mt-1 text-base font-semibold text-[var(--ink)]">
              {t("image.resize.heading")}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {t("image.resize.desc")}
            </p>
          </div>
          <div className="inline-flex rounded-xs border border-[var(--border)] bg-[var(--bg)] p-0.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setResizeMode("actual")}
              className={resizeMode === "actual" ? ACTIVE_BTN : INACTIVE_BTN}
            >
              {t("image.resize.modeActual")}
            </button>
            <button
              type="button"
              onClick={() => setResizeMode("equal")}
              className={resizeMode === "equal" ? ACTIVE_BTN : INACTIVE_BTN}
            >
              {t("image.resize.modeEqual")}
            </button>
          </div>
        </div>

        <div
          className={
            resizeMode === "equal"
              ? "mt-5 grid gap-5 md:grid-cols-3"
              : "mt-5 flex flex-wrap items-end gap-5"
          }
        >
          {RESIZE_VARIANTS.map((variant) => (
            <article
              key={variant.id}
              className="flex max-w-full flex-col rounded-xs border border-[var(--border)] bg-[var(--bg)] p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] font-semibold text-[var(--ink)]">
                  {t(variant.labelKey)}
                </span>
                <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                  q=75 · sizes={variant.sizes}
                </span>
              </div>
              <div
                style={{
                  width: resizeMode === "equal" ? "100%" : `${variant.width}px`,
                  maxWidth: "100%",
                }}
                className="overflow-hidden rounded-xs border border-[var(--border)] bg-[var(--surface)] aspect-[16/10]"
              >
                <Image
                  id={variant.id}
                  src={staticArchitecture}
                  alt={`Resized architectural study (${variant.width} × ${variant.height})`}
                  width={variant.width}
                  height={variant.height}
                  quality={75}
                  sizes={variant.sizes}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-[210px]">
                <ImageTelemetry
                  targetId={variant.id}
                  originalBytes={STATIC_ORIGINAL_BYTES}
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-sm border border-[var(--border)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
              {t("image.quality.eyebrow")}
            </span>
            <h2 className="mt-1 text-base font-semibold text-[var(--ink)]">
              {t("image.quality.heading")}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {t("image.quality.desc")}
            </p>
          </div>
          <div className="inline-flex rounded-xs border border-[var(--border)] bg-[var(--bg)] p-0.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setZoomQuality(false)}
              className={!zoomQuality ? ACTIVE_BTN : INACTIVE_BTN}
            >
              {t("image.quality.zoomOff")}
            </button>
            <button
              type="button"
              onClick={() => setZoomQuality(true)}
              className={zoomQuality ? ACTIVE_BTN : INACTIVE_BTN}
            >
              {t("image.quality.zoomOn")}
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          {QUALITY_VARIANTS.map((variant) => (
            <article
              key={variant.id}
              className="flex flex-col rounded-xs border border-[var(--border)] bg-[var(--bg)] p-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-[var(--ink)]">
                  {t(variant.labelKey)}
                </span>
                <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                  sizes=320px
                </span>
              </div>
              <div className="overflow-hidden rounded-xs border border-[var(--border)] bg-[var(--surface)] aspect-[16/10]">
                <Image
                  id={variant.id}
                  src={staticArchitecture}
                  alt={`Architectural study compressed at quality ${variant.quality}`}
                  width={640}
                  height={400}
                  quality={variant.quality}
                  sizes="320px"
                  style={{
                    transform: zoomQuality ? "scale(2.5)" : "scale(1)",
                    transformOrigin: "center",
                  }}
                  className="h-full w-full object-cover transition-transform duration-200"
                />
              </div>
              <ImageTelemetry
                targetId={variant.id}
                originalBytes={STATIC_ORIGINAL_BYTES}
                showRendered={false}
              />
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

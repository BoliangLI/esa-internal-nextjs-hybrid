import Link from "next/link";
import type { ReactNode } from "react";

const LINKS = [
  { href: "/revalidate", label: "/revalidate (Hub)" },
  { href: "/revalidate/alpha", label: "/revalidate/alpha (Group A)" },
  { href: "/revalidate/beta", label: "/revalidate/beta (Group B)" },
  { href: "/revalidate/control", label: "/revalidate/control (Control)" },
];

export default function RevalidateLayout({
  children,
}: {
  children: ReactNode;
}) {
  const layoutGenerationId = crypto.randomUUID().slice(0, 8);
  const layoutGeneratedAt = new Date().toISOString();

  return (
    <div
      className="space-y-6"
      data-isr-layout-id={layoutGenerationId}
      data-isr-layout-at={layoutGeneratedAt}
    >
      <nav className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              className="rounded-xs border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[var(--ink)] no-underline transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              {item.label}
            </Link>
          ))}
        </div>
        <span className="text-[11px] text-[var(--ink-muted)]">
          Layout ID: <strong className="text-[var(--ink)]">{layoutGenerationId}</strong>
        </span>
      </nav>
      {children}
    </div>
  );
}

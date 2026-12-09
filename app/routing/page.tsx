import { T } from "../i18n/LocaleProvider";
import type { MessageKey } from "../i18n/messages";

export const dynamic = "force-dynamic";

const routes: Array<[string, MessageKey]> = [
  ["/routing", "routing.direct"],
  ["/routing/redirect", "routing.redirect"],
  ["/routing/rewrite", "routing.rewrite"],
  ["/routing/proxy", "routing.proxy"],
  ["/pages-ssr", "routing.pages"],
];

export default async function RoutingPage({
  searchParams,
}: { searchParams: Promise<{ via?: string }> }) {
  const { via } = await searchParams;
  return (
    <article className="space-y-6">
      <h1 className="text-2xl font-semibold"><T k="routing.title" /></h1>
      <p><T k="routing.help" /></p>
      <ul className="grid gap-2">
        {routes.map(([href, label]) => (
          <li key={href}><a className="text-[var(--accent)] underline" href={href}><T k={label} /> · {href}</a></li>
        ))}
      </ul>
      <section className="space-y-2 border-t border-[var(--border)] pt-4">
        <h2 className="font-semibold"><T k="routing.rsc" /></h2>
        <p><T k="routing.source" /> · <code data-routing-source>{via ?? "direct"}</code></p>
        <p><T k="routing.request" /> · <code data-rsc-request>{crypto.randomUUID()}</code></p>
        <p><T k="routing.scope" /></p>
      </section>
      <section className="space-y-2 border-t border-[var(--border)] pt-4">
        <a href="/revalidate" className="text-[var(--accent)] underline"><T k="routing.experiment" /></a>
        <p><T k="routing.experimentScope" /></p>
      </section>
    </article>
  );
}

import { headers } from "next/headers";
import { T } from "../../i18n/LocaleProvider";

export default async function ProxyPage() {
  const source = (await headers()).get("x-next-demo-source");
  return (
    <article className="space-y-4">
      <h1 className="text-2xl font-semibold"><T k="routing.proxy" /></h1>
      <p><T k="routing.scope" /></p>
      <p><code>x-next-demo-source</code> · <output data-routing-source>{source ?? "—"}</output></p>
      <a href="/routing" className="text-[var(--accent)] underline"><T k="routing.title" /></a>
    </article>
  );
}

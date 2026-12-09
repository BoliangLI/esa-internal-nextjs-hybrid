import type { AppProps } from "next/app";
import { SiteHeader } from "../app/components/SiteHeader";
import { LocaleProvider } from "../app/i18n/LocaleProvider";
import "../app/globals.css";

export default function PagesApp({ Component, pageProps }: AppProps) {
  return (
    <LocaleProvider>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
        <Component {...pageProps} />
      </main>
    </LocaleProvider>
  );
}

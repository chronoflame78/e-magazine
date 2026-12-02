import Link from "next/link";
import { getMessages, LOCALES } from "@/lib/i18n";

// not-found pages don't receive route params, so this one speaks both languages.
export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center gap-12 px-5 text-center">
      <p className="font-serif text-7xl font-bold text-accent">404</p>
      {LOCALES.map((locale) => {
        const m = getMessages(locale);
        return (
          <section key={locale} lang={locale}>
            <h1 className="font-serif text-2xl font-bold">{m.notFound.title}</h1>
            <p className="mt-2 text-muted">{m.notFound.body}</p>
            <Link href={`/${locale}`} className="mt-4 inline-block text-accent underline-offset-4 hover:underline">
              {m.notFound.backHome}
            </Link>
          </section>
        );
      })}
    </main>
  );
}

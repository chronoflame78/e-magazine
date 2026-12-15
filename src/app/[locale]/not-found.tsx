import Link from "next/link";
import { getMessages, LOCALES } from "@/lib/i18n";

// not-found pages don't receive route params, so this one speaks both languages.
export default function NotFound() {
  return (
    <main id="main" className="flex min-h-[80vh] items-center justify-center px-4 py-10">
      {/* On a white sheet: the layout puts the background photo behind every page (R16). */}
      <div className="flex w-full max-w-2xl flex-col items-center gap-12 bg-paper px-6 py-14 text-center shadow-[0_20px_60px_rgb(0_0_0/0.25)]">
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
      </div>
    </main>
  );
}

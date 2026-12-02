import { getMessages, type Locale } from "@/lib/i18n";

export function SiteFooter({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-10 text-sm text-muted sm:flex-row sm:justify-between sm:px-8">
        <p className="font-serif text-base text-ink">{m.site.name}</p>
        <p>
          © {new Date().getFullYear()} {m.site.name}. {m.footer.rights}
        </p>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { getMessages, type Locale } from "@/lib/i18n";
import { getMenu } from "@/lib/queries";

/** Near-black footer with the wordmark and section links (reading-pages R4). */
export async function SiteFooter({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  const menu = await getMenu(locale);
  return (
    <footer className="mt-24 bg-night text-white/70">
      <div className="mx-auto max-w-[1140px] px-5 py-14 text-center xl:px-0">
        <Link href={`/${locale}`} className="text-4xl font-bold tracking-[-0.01em] text-accent">
          {m.site.name}
        </Link>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-bold uppercase tracking-[0.15em]">
          <li>
            <Link href={`/${locale}`} className="hover:text-accent">
              {m.nav.home}
            </Link>
          </li>
          {menu.map((c) => (
            <li key={c.id}>
              <Link href={`/${locale}/category/${c.slug}`} className="hover:text-accent">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-xs tracking-[0.1em]">
          © {new Date().getFullYear()} {m.site.name}. {m.footer.rights}
        </p>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { getMessages, type Locale } from "@/lib/i18n";
import { getMenu } from "@/lib/queries";

/**
 * Near-black footer (reading-pages R4): wordmark and tagline, the menu links, then the
 * project line and contact details from the team's Content Mapping (K6).
 */
export async function SiteFooter({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  const menu = await getMenu(locale);
  const f = m.footer;
  return (
    <footer className="mt-24 bg-night text-white/70">
      <div className="mx-auto max-w-[1140px] px-5 py-14 text-center xl:px-0">
        <Link href={`/${locale}`} className="text-4xl font-bold tracking-[-0.01em] text-accent">
          {m.site.name}
        </Link>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em]">{m.site.tagline}</p>
        <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-bold uppercase tracking-[0.15em]">
          <li>
            <Link href={`/${locale}`} className="hover:text-accent">
              {m.nav.home}
            </Link>
          </li>
          <li>
            <Link href={`/${locale}/about`} className="hover:text-accent">
              {m.nav.about}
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
        <p className="mx-auto mt-8 max-w-[720px] text-sm leading-relaxed">{m.site.about}</p>
        <p className="mt-4 text-sm">
          <span className="font-bold uppercase tracking-[0.15em] text-white/90">{f.contact}</span>
          {" · "}
          {f.phone}:{" "}
          <a href={`tel:${f.phoneNumber}`} className="hover:text-accent">
            {f.phoneNumber}
          </a>{" "}
          ({f.contactName}){" · "}
          {f.email}:{" "}
          <a href={`mailto:${f.emailAddress}`} className="hover:text-accent">
            {f.emailAddress}
          </a>
        </p>
        <p className="mt-8 text-xs tracking-[0.1em]">
          © {new Date().getFullYear()} {m.site.name}. {f.rights}
        </p>
      </div>
    </footer>
  );
}

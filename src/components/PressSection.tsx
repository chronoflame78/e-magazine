import { formatDate, format, getMessages, type Locale } from "@/lib/i18n";
import Link from "next/link";
import { acknowledgement, beyondPath, pressItems, type PressItem } from "@/lib/press";

// The Special+ page's press coverage: the acknowledgement, then one card per article an
// outlet published. Cards look like RowCard but open the outlet's page in a new tab.

function PressCard({ item, locale }: { item: PressItem; locale: Locale }) {
  const m = getMessages(locale);
  const text = item[locale];
  const label = `${text.title} – ${format(m.press.readOn, { outlet: item.outlet })} (${m.press.newTab})`;
  return (
    <article data-testid="press-card" className="border-b border-dotted border-rule pb-8">
      <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={label} className="group grid gap-6 sm:grid-cols-[260px_1fr]">
        <span className="block overflow-hidden">
          {/* A static file from public/press/, already sized: no image pipeline needed. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.image} alt="" width={800} height={533} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        </span>
        <span className="block">
          <span className="block text-[21px] font-bold leading-[1.25] text-ink group-hover:text-accent">
            {text.title}
            <span aria-hidden className="ml-1.5 inline-block text-base text-muted group-hover:text-accent">
              ↗
            </span>
          </span>
          <span className="mt-3 line-clamp-3 block text-[15px] leading-relaxed text-muted">{text.excerpt}</span>
          <span className="mt-4 flex items-center gap-3">
            <span className="inline-block bg-chip px-2 pb-1 pt-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-muted group-hover:bg-accent group-hover:text-paper">{item.outlet}</span>
            <time dateTime={item.publishedAt} className="pt-0.5 text-xs text-muted">
              {formatDate(item.publishedAt, locale)}
            </time>
          </span>
        </span>
      </a>
    </article>
  );
}

/** Photo + centred title, like MenuCard, for the Special+ menu panel. */
export function PressMenuCard({ item, locale }: { item: PressItem; locale: Locale }) {
  const m = getMessages(locale);
  const text = item[locale];
  return (
    <article>
      <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${text.title} – ${format(m.press.readOn, { outlet: item.outlet })} (${m.press.newTab})`} className="group block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt="" width={800} height={533} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
        <span className="mt-4 block text-center text-[13px] font-bold uppercase leading-snug tracking-[0.12em] text-ink group-hover:text-accent">
          {text.title} <span aria-hidden>↗</span>
        </span>
        <span className="mt-1 block text-center text-[11px] uppercase tracking-[0.12em] text-muted">{item.outlet}</span>
      </a>
    </article>
  );
}

/** `label` adds the small "Beyond the Pages" heading between the acknowledgements and the cards (on Special+, not on that page itself). */
export function PressSection({ locale, label }: { locale: Locale; label?: boolean }) {
  const m = getMessages(locale);
  const ack = acknowledgement[locale];
  return (
    <section aria-labelledby="press-acknowledgement" className="mb-12">
      <div className="mb-10 border-l-2 border-accent pl-5">
        <h2 id="press-acknowledgement" className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
          {ack.title}
        </h2>
        {ack.paragraphs.map((p) => (
          <p key={p.slice(0, 24)} className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink">
            {p}
          </p>
        ))}
      </div>
      {label && (
        <h2 className="mb-6 border-b border-rule pb-3 text-sm font-bold uppercase tracking-[0.2em] text-ink">
          <Link href={beyondPath(locale)} className="hover:text-accent">
            {m.press.section}
          </Link>
        </h2>
      )}
      <div className="space-y-8">
        {pressItems.map((item) => (
          <PressCard key={item.url} item={item} locale={locale} />
        ))}
      </div>
    </section>
  );
}

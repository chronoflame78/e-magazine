import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HighlightCard, TileCard } from "@/components/ArticleCard";
import { PageShell } from "@/components/PageShell";
import { SectionHeading } from "@/components/SectionHeading";
import { getMessages, hasLocale, LOCALES, type Locale } from "@/lib/i18n";
import { getHome, type HomeBand } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 86400;
// Rendered on first request, then cached: builds never need a database (D12).
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) return {};
  const m = getMessages(locale);
  return pageMetadata({
    locale,
    path: `/${locale}`,
    title: m.site.name,
    description: m.site.description,
    alternates: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
  });
}

/**
 * The section bands cycle through the reference's layouts (R7). The two-large-tiles layout
 * is only used when a band has exactly two articles: the second band (Photography) shows
 * three tiles like the first (Sections), as the editors asked.
 */
function Band({ band, locale, layout }: { band: HomeBand; locale: Locale; layout: number }) {
  const m = getMessages(locale);
  const items = band.items;
  const tile = "(min-width: 1140px) 380px, (min-width: 640px) 33vw, 100vw";
  let body;
  if (items.length === 1) {
    body = <TileCard article={items[0]} locale={locale} large sizes="(min-width: 1140px) 1140px, 100vw" className="aspect-[4/3] sm:aspect-[21/8]" />;
  } else if (items.length === 2) {
    body = (
      <div className="grid gap-1.5 sm:grid-cols-2">
        {items.slice(0, 2).map((a) => (
          <TileCard key={a.id} article={a} locale={locale} large sizes="(min-width: 1140px) 570px, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3]" />
        ))}
      </div>
    );
  } else if (layout === 2) {
    body = (
      <div className="grid gap-8 sm:grid-cols-3">
        {items.slice(0, 3).map((a) => (
          <HighlightCard key={a.id} article={a} locale={locale} />
        ))}
      </div>
    );
  } else if (layout === 3 && items.length >= 3) {
    body = (
      <div className="grid gap-1.5 sm:grid-cols-3 sm:grid-rows-2">
        <TileCard article={items[0]} locale={locale} large sizes="(min-width: 1140px) 760px, 100vw" className="aspect-[4/3] sm:col-span-2 sm:row-span-2 sm:aspect-auto" />
        {items.slice(1, 3).map((a) => (
          <TileCard key={a.id} article={a} locale={locale} sizes={tile} className="aspect-[4/3]" />
        ))}
      </div>
    );
  } else {
    body = (
      <div className="grid gap-1.5 sm:grid-cols-3">
        {items.slice(0, 3).map((a) => (
          <TileCard key={a.id} article={a} locale={locale} sizes={tile} className="aspect-[5/4]" />
        ))}
      </div>
    );
  }
  return (
    <section className="mt-20">
      <SectionHeading href={`/${locale}/category/${band.category.slug}`} linkLabel={m.list.seeAll}>
        {band.category.name}
      </SectionHeading>
      {body}
    </section>
  );
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const m = getMessages(locale);
  const home = await getHome(locale);
  const [lead, ...side] = home.mosaic;

  const mosaic = lead ? (
    <div className="mb-16 grid gap-1.5 md:grid-cols-3 md:grid-rows-2">
      <TileCard article={lead} locale={locale} large details priority sizes="(min-width: 1140px) 760px, 100vw" className="aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[546px]" />
      {side.map((a) => (
        <TileCard key={a.id} article={a} locale={locale} details sizes="(min-width: 1140px) 380px, 100vw" className="aspect-[4/3] md:aspect-auto md:min-h-[270px]" />
      ))}
    </div>
  ) : null;

  const bands = home.bands.map((band, i) => <Band key={band.category.id} band={band} locale={locale} layout={i % 4} />);

  return (
    <PageShell locale={locale} alternates={Object.fromEntries(LOCALES.map((l) => [l, `/${l}`]))} before={mosaic} after={bands} sidebar>
      <h1 className="sr-only">{m.site.name}</h1>
      {!lead && <p className="py-24 text-center text-muted">{m.list.empty}</p>}
      {home.highlights.length > 0 && (
        <section>
          <SectionHeading>{m.list.highlights}</SectionHeading>
          <div className="grid gap-x-7 gap-y-9 sm:grid-cols-2">
            {home.highlights.map((a) => (
              <HighlightCard key={a.id} article={a} locale={locale} />
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format, getMessages, hasLocale, type Locale } from "@/lib/i18n";
import { assertPageExists, parsePageParam } from "@/lib/paging";
import { getAuthorPage, getCategoryPage, getTagPage, type Alternates, type ArticleCard } from "@/lib/queries";
import { pressPage } from "@/lib/press";
import { pageMetadata } from "@/lib/seo";
import { RowCard } from "./ArticleCard";
import { MediaImage } from "./MediaImage";
import { PageShell } from "./PageShell";
import { Pagination, pagePath } from "./Pagination";
import { PressSection } from "./PressSection";
import { SectionHeading } from "./SectionHeading";

/** Category, author and tag pages share this shape: a heading, a grid, pagination. */
export type ListingKind = "category" | "author" | "tag";
export type ListingParams = Promise<{ locale: string; slug: string; n?: string }>;

type Loaded = {
  locale: Locale;
  page: number;
  totalPages: number;
  basePath: string;
  title: string;
  intro: React.ReactNode;
  description: string | null;
  alternates: Alternates;
  items: ArticleCard[];
  /** Special+ and Beyond the Pages only: the press coverage cards (src/lib/press.ts). */
  press?: "special" | "beyond" | null;
};

async function load(kind: ListingKind, params: ListingParams): Promise<Loaded> {
  const { locale, slug, n } = await params;
  if (!hasLocale(locale)) notFound();
  const basePath = `/${locale}/${kind}/${slug}`;
  const page = parsePageParam(n, basePath);
  const m = getMessages(locale);

  // Base-path alternates point at page 1 in the other language: page numbers don't line up.
  if (kind === "category") {
    const data = await getCategoryPage(locale, slug, page);
    if (!data) notFound();
    const { category } = data;
    const chips = category.children.length > 0 ? category.children : category.siblings;
    return {
      locale, page, basePath, items: data.items, alternates: category.alternates,
      totalPages: assertPageExists(page, data.total),
      press: page === 1 ? pressPage(locale, slug) : null,
      title: category.name,
      description: category.description,
      intro: (
        <>
          {category.parent && (
            <Link href={`/${locale}/category/${category.parent.slug}`} className="mb-3 inline-block text-xs font-bold uppercase tracking-[0.15em] text-accent hover:underline">
              {category.parent.name}
            </Link>
          )}
          <SectionHeading as="h1" size="lg">
            {category.name}
          </SectionHeading>
          <p className="-mt-5 text-sm uppercase tracking-[0.2em] text-muted">{format(m.list.section, { name: category.name })}</p>
          {category.description && <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted">{category.description}</p>}
          {/* Subcategory chips; on a subcategory, its siblings stay, with the current one marked. */}
          {chips.length > 0 && (
            <nav aria-label={m.list.subcategories} className="mt-6 flex flex-wrap gap-2">
              {chips.map((c) => {
                const current = c.id === category.id;
                return (
                  <Link
                    key={c.id}
                    href={`/${locale}/category/${c.slug}`}
                    aria-current={current ? "page" : undefined}
                    className={`px-3 pb-1.5 pt-2 text-xs font-bold uppercase tracking-[0.12em] hover:bg-accent hover:text-paper ${current ? "bg-accent text-paper" : "bg-chip text-muted"}`}
                  >
                    {c.name}
                  </Link>
                );
              })}
            </nav>
          )}
        </>
      ),
    };
  }

  if (kind === "author") {
    const data = await getAuthorPage(locale, slug, page);
    if (!data) notFound();
    const { author } = data;
    return {
      locale, page, basePath, items: data.items, alternates: author.alternates,
      totalPages: assertPageExists(page, data.total),
      title: author.name,
      description: author.bio,
      intro: (
        <>
          {author.avatar && <MediaImage image={author.avatar} sizes="96px" className="mb-5 size-24 rounded-full object-cover" />}
          <SectionHeading as="h1" size="lg">
            {author.name}
          </SectionHeading>
          {author.bio && <p className="-mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">{author.bio}</p>}
          <h2 className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-muted">{format(m.list.articlesBy, { name: author.name })}</h2>
        </>
      ),
    };
  }

  const data = await getTagPage(locale, slug, page);
  if (!data) notFound();
  const { tag } = data;
  return {
    locale, page, basePath, items: data.items, alternates: tag.alternates,
    totalPages: assertPageExists(page, data.total),
    title: `#${tag.name}`,
    description: format(m.list.taggedWith, { name: tag.name }),
    intro: (
      <SectionHeading as="h1" size="lg">
        #{tag.name}
      </SectionHeading>
    ),
  };
}

export async function listingMetadata(kind: ListingKind, params: ListingParams): Promise<Metadata> {
  const d = await load(kind, params);
  const m = getMessages(d.locale);
  return pageMetadata({
    locale: d.locale,
    path: pagePath(d.basePath, d.page),
    title: d.page > 1 ? `${d.title} · ${format(m.list.pageOf, { page: d.page, total: d.totalPages })}` : d.title,
    description: d.description,
    alternates: d.page > 1 ? { [d.locale]: pagePath(d.basePath, d.page) } : d.alternates,
  });
}

export async function Listing({ kind, params }: { kind: ListingKind; params: ListingParams }) {
  const d = await load(kind, params);
  const m = getMessages(d.locale);
  return (
    <PageShell locale={d.locale} alternates={d.alternates} sidebar>
      <header className="mb-10">{d.intro}</header>
      {d.press && <PressSection locale={d.locale} label={d.press === "special"} />}
      {d.items.length === 0 ? (
        !d.press && <p className="py-12 text-muted">{m.list.empty}</p>
      ) : (
        <div className="space-y-8">
          {d.items.map((a) => (
            <RowCard key={a.id} article={a} locale={d.locale} />
          ))}
        </div>
      )}
      <Pagination locale={d.locale} basePath={d.basePath} page={d.page} totalPages={d.totalPages} />
    </PageShell>
  );
}

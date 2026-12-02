import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { format, getMessages, hasLocale, type Locale } from "@/lib/i18n";
import { assertPageExists, parsePageParam } from "@/lib/paging";
import { getAuthorPage, getCategoryPage, getTagPage, type Alternates, type ArticleCard } from "@/lib/queries";
import { pageMetadata } from "@/lib/seo";
import { ArticleGrid } from "./ArticleCard";
import { MediaImage } from "./MediaImage";
import { PageShell } from "./PageShell";
import { Pagination, pagePath } from "./Pagination";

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
    return {
      locale, page, basePath, items: data.items, alternates: category.alternates,
      totalPages: assertPageExists(page, data.total),
      title: category.name,
      description: category.description,
      intro: (
        <>
          {category.parent && (
            <Link href={`/${locale}/category/${category.parent.slug}`} className="text-xs font-semibold uppercase tracking-[0.2em] text-accent hover:underline">
              {category.parent.name}
            </Link>
          )}
          <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">{category.name}</h1>
          {category.description && <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{category.description}</p>}
          {category.children.length > 0 && (
            <nav aria-label={m.list.subcategories} className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
              {category.children.map((c) => (
                <Link key={c.id} href={`/${locale}/category/${c.slug}`} className="rounded-full border border-rule px-4 py-1.5 hover:border-accent hover:text-accent">
                  {c.name}
                </Link>
              ))}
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
          {author.avatar && <MediaImage image={author.avatar} sizes="96px" className="mx-auto mb-5 size-24 rounded-full object-cover" />}
          <h1 className="font-serif text-4xl font-bold">{author.name}</h1>
          {author.bio && <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">{author.bio}</p>}
          <h2 className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-muted">{format(m.list.articlesBy, { name: author.name })}</h2>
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
    intro: <h1 className="font-serif text-4xl font-bold">{format(m.list.taggedWith, { name: tag.name })}</h1>,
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
    <PageShell locale={d.locale} alternates={d.alternates}>
      <header className="mb-14 text-center">{d.intro}</header>
      <ArticleGrid articles={d.items} locale={d.locale} emptyText={m.list.empty} />
      <Pagination locale={d.locale} basePath={d.basePath} page={d.page} totalPages={d.totalPages} />
    </PageShell>
  );
}

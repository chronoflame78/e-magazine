import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/ArticleView";
import { getDb } from "@/db/client";
import { requireAdminPage } from "@/lib/auth/guard";
import { hasLocale } from "@/lib/locales";
import { getArticle } from "@/lib/queries/public";

export const metadata = { title: "Preview" };

type Props = { params: Promise<{ id: string; locale: string }> };

/** Draft preview: any status, uncached, admin only (D13). Same markup as the public page. */
export default async function PreviewPage({ params }: Props) {
  await requireAdminPage();
  const { id: rawId, locale } = await params;
  const id = Number(rawId);
  if (!hasLocale(locale) || !Number.isInteger(id)) notFound();
  const article = await getArticle(await getDb(), locale, id, { includeUnpublished: true });
  if (!article) notFound();
  return (
    <>
      <p className="mb-8 flex items-center justify-between rounded border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
        <span>Preview ({locale.toUpperCase()}). Readers see this only when it is published.</span>
        <Link href={`/admin/articles/${id}`} className="font-medium underline">
          Back to editing
        </Link>
      </p>
      <div lang={locale}>
        <ArticleView locale={locale} article={article} />
      </div>
    </>
  );
}

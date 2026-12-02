import { notFound } from "next/navigation";
import { saveArticleAction } from "@/app/admin/actions";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { getDb } from "@/db/client";
import { getArticleForEdit } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";
import { loadArticleFormOptions } from "../form-options";

export const metadata = { title: "Edit article" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditArticlePage({ params, searchParams }: Props) {
  await requireAdminPage();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const [article, options] = await Promise.all([getArticleForEdit(await getDb(), id), loadArticleFormOptions()]);
  if (!article) notFound();
  const title = article.translations.vi?.title || article.translations.en?.title || `Article #${id}`;
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-bold">{title}</h1>
      {/* No key: remounting after a save would reset the form state and hide "Saved". */}
      <ArticleForm action={saveArticleAction} options={options} article={article} savedJustNow={(await searchParams).saved === "1"} />
    </>
  );
}

import { saveArticleAction } from "@/app/admin/actions";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { requireAdminPage } from "@/lib/auth/guard";
import { EMPTY_DOC } from "@/lib/richtext/render";
import { loadArticleFormOptions } from "../form-options";

export const metadata = { title: "New article" };

export default async function NewArticlePage() {
  await requireAdminPage();
  const options = await loadArticleFormOptions();
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-bold">New article</h1>
      <ArticleForm
        action={saveArticleAction}
        options={options}
        article={{
          id: null,
          categoryId: null,
          heroMediaId: null,
          featured: false,
          authorIds: [],
          tagIds: [],
          translations: {
            vi: { title: "", slug: "", excerpt: null, bodyJson: EMPTY_DOC, credits: null, seoTitle: null, seoDescription: null, status: "draft", publishedAt: null },
          },
        }}
      />
    </>
  );
}

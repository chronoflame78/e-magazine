import { notFound } from "next/navigation";
import { deleteCategoryAction, saveCategoryAction } from "@/app/admin/actions";
import { CategoryForm, DeleteButton } from "@/components/admin/forms";
import { getDb } from "@/db/client";
import { listCategoriesForAdmin } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata = { title: "Edit category" };

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const id = Number((await params).id);
  const categories = await listCategoriesForAdmin(await getDb());
  const category = categories.find((c) => c.id === id);
  if (!category) notFound();
  const parents = categories.filter((c) => !c.parentId).map((c) => ({ id: c.id, label: c.translations.vi?.name ?? `#${c.id}` }));
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-bold">{category.translations.vi?.name ?? "Category"}</h1>
      <CategoryForm action={saveCategoryAction} parents={parents} category={category} />
      <div className="mt-12 border-t border-rule pt-6">
        <DeleteButton action={deleteCategoryAction} id={id} label="Delete category" />
      </div>
    </>
  );
}

import { saveCategoryAction } from "@/app/admin/actions";
import { CategoryForm } from "@/components/admin/forms";
import { getDb } from "@/db/client";
import { listCategoriesForAdmin } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata = { title: "New category" };

export default async function NewCategoryPage() {
  await requireAdminPage();
  const categories = await listCategoriesForAdmin(await getDb());
  const parents = categories.filter((c) => !c.parentId).map((c) => ({ id: c.id, label: c.translations.vi?.name ?? `#${c.id}` }));
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-bold">New category</h1>
      <CategoryForm action={saveCategoryAction} parents={parents} category={{ id: null, parentId: null, position: 0, translations: {} }} />
    </>
  );
}

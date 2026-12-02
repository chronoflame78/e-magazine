import Link from "next/link";
import { buttonClass } from "@/components/admin/ui";
import { getDb } from "@/db/client";
import { listCategoriesForAdmin } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireAdminPage();
  const categories = await listCategoriesForAdmin(await getDb());
  const top = categories.filter((c) => !c.parentId);
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold">Categories</h1>
        <Link href="/admin/categories/new" className={buttonClass}>
          New category
        </Link>
      </div>
      <ul className="space-y-2">
        {top.map((c) => (
          <li key={c.id}>
            <Link href={`/admin/categories/${c.id}`} className="font-medium hover:text-accent">
              {c.translations.vi?.name} <span className="text-muted">/ {c.translations.en?.name}</span>
            </Link>
            <ul className="ml-6 mt-1 space-y-1 text-sm">
              {categories.filter((s) => s.parentId === c.id).map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/categories/${s.id}`} className="hover:text-accent">
                    {s.translations.vi?.name} <span className="text-muted">/ {s.translations.en?.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}

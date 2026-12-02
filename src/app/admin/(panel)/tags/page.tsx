import Link from "next/link";
import { buttonClass } from "@/components/admin/ui";
import { getDb } from "@/db/client";
import { listTagsForAdmin } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata = { title: "Tags" };

export default async function TagsPage() {
  await requireAdminPage();
  const tags = await listTagsForAdmin(await getDb());
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold">Tags</h1>
        <Link href="/admin/tags/new" className={buttonClass}>
          New tag
        </Link>
      </div>
      <ul className="flex flex-wrap gap-2">
        {tags.map((t) => (
          <li key={t.id}>
            <Link href={`/admin/tags/${t.id}`} className="inline-block rounded-full bg-accent-soft px-3 py-1 text-sm text-accent hover:bg-accent hover:text-paper">
              {t.translations.vi?.name} / {t.translations.en?.name}
            </Link>
          </li>
        ))}
      </ul>
      {tags.length === 0 && <p className="py-12 text-center text-muted">No tags yet.</p>}
    </>
  );
}

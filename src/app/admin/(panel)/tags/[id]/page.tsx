import { notFound } from "next/navigation";
import { deleteTagAction, saveTagAction } from "@/app/admin/actions";
import { DeleteButton, TagForm } from "@/components/admin/forms";
import { getDb } from "@/db/client";
import { listTagsForAdmin } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata = { title: "Edit tag" };

export default async function EditTagPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const id = Number((await params).id);
  const tag = (await listTagsForAdmin(await getDb())).find((t) => t.id === id);
  if (!tag) notFound();
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-bold">#{tag.translations.vi?.name ?? "tag"}</h1>
      <TagForm action={saveTagAction} tag={tag} />
      <div className="mt-12 border-t border-rule pt-6">
        <DeleteButton action={deleteTagAction} id={id} label="Delete tag" />
      </div>
    </>
  );
}

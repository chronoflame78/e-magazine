import { notFound } from "next/navigation";
import { deleteAuthorAction, saveAuthorAction } from "@/app/admin/actions";
import { AuthorForm, DeleteButton } from "@/components/admin/forms";
import { getDb } from "@/db/client";
import { loadPickerMedia } from "@/lib/admin/picker";
import { listAuthorsForAdmin } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata = { title: "Edit author" };

export default async function EditAuthorPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const id = Number((await params).id);
  const db = await getDb();
  const [authors, media] = await Promise.all([listAuthorsForAdmin(db), loadPickerMedia(db)]);
  const author = authors.find((a) => a.id === id);
  if (!author) notFound();
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-bold">{author.name}</h1>
      <AuthorForm action={saveAuthorAction} media={media} author={author} />
      <div className="mt-12 border-t border-rule pt-6">
        <DeleteButton action={deleteAuthorAction} id={id} label="Delete author" />
      </div>
    </>
  );
}

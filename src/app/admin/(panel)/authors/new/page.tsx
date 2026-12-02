import { saveAuthorAction } from "@/app/admin/actions";
import { AuthorForm } from "@/components/admin/forms";
import { getDb } from "@/db/client";
import { listMediaOptions } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata = { title: "New author" };

export default async function NewAuthorPage() {
  await requireAdminPage();
  const media = await listMediaOptions(await getDb());
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-bold">New author</h1>
      <AuthorForm action={saveAuthorAction} media={media} author={{ id: null, name: "", slug: "", avatarMediaId: null, bios: {} }} />
    </>
  );
}

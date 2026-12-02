import { saveTagAction } from "@/app/admin/actions";
import { TagForm } from "@/components/admin/forms";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata = { title: "New tag" };

export default async function NewTagPage() {
  await requireAdminPage();
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-bold">New tag</h1>
      <TagForm action={saveTagAction} tag={{ id: null, translations: {} }} />
    </>
  );
}

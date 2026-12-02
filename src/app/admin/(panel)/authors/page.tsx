import Link from "next/link";
import { buttonClass } from "@/components/admin/ui";
import { getDb } from "@/db/client";
import { listAuthorsForAdmin } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";

export const metadata = { title: "Authors" };

export default async function AuthorsPage() {
  await requireAdminPage();
  const authors = await listAuthorsForAdmin(await getDb());
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold">Authors</h1>
        <Link href="/admin/authors/new" className={buttonClass}>
          New author
        </Link>
      </div>
      <ul className="space-y-2">
        {authors.map((a) => (
          <li key={a.id}>
            <Link href={`/admin/authors/${a.id}`} className="font-medium hover:text-accent">
              {a.name}
            </Link>{" "}
            <span className="font-mono text-xs text-muted">{a.slug}</span>
          </li>
        ))}
      </ul>
      {authors.length === 0 && <p className="py-12 text-center text-muted">No authors yet.</p>}
    </>
  );
}

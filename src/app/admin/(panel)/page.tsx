import Link from "next/link";
import { buttonClass, StatusBadge } from "@/components/admin/ui";
import { getDb } from "@/db/client";
import { listArticlesForAdmin } from "@/lib/admin/queries";
import { requireAdminPage } from "@/lib/auth/guard";
import { LOCALES } from "@/lib/locales";

export const metadata = { title: "Articles" };

export default async function ArticlesPage() {
  await requireAdminPage();
  const articles = await listArticlesForAdmin(await getDb());
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold">Articles</h1>
        <Link href="/admin/articles/new" className={buttonClass}>
          New article
        </Link>
      </div>
      <table className="w-full text-left text-sm">
        <thead className="border-b border-ink text-xs uppercase tracking-wider text-muted">
          <tr>
            <th className="py-2 pr-4">Title</th>
            <th className="py-2 pr-4">Category</th>
            {LOCALES.map((l) => (
              <th key={l} className="py-2 pr-4">
                {l.toUpperCase()}
              </th>
            ))}
            <th className="py-2">Updated</th>
          </tr>
        </thead>
        <tbody>
          {articles.map((a) => (
            <tr key={a.id} className="border-b border-rule" data-testid="admin-article-row">
              <td className="py-2 pr-4">
                <Link href={`/admin/articles/${a.id}`} className="font-medium hover:text-accent">
                  {a.translations.vi?.title ?? a.translations.en?.title ?? `#${a.id}`}
                </Link>
              </td>
              <td className="py-2 pr-4 text-muted">{a.category}</td>
              {LOCALES.map((l) => (
                <td key={l} className="py-2 pr-4">
                  <StatusBadge status={a.translations[l]?.status} />
                </td>
              ))}
              <td className="py-2 text-muted">
                <time dateTime={a.updatedAt}>{new Date(a.updatedAt).toLocaleString("en-GB", { timeZone: "Asia/Ho_Chi_Minh" })}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {articles.length === 0 && <p className="py-12 text-center text-muted">No articles yet.</p>}
    </>
  );
}

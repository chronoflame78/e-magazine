import Link from "next/link";
import type { ReactNode } from "react";
import { logout } from "@/app/admin/actions";
import { secondaryButtonClass } from "@/components/admin/ui";
import { requireAdminPage } from "@/lib/auth/guard";

// The layout check is a convenience only: every page under it calls requireAdminPage()
// itself, and every Server Action calls requireAdminAction() (D4).
export default async function PanelLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminPage();
  const links = [
    ["/admin", "Articles"],
    ["/admin/categories", "Categories"],
    ["/admin/authors", "Authors"],
    ["/admin/tags", "Tags"],
    ["/admin/media", "Media"],
  ];
  return (
    <div className="min-h-screen">
      <header className="border-b border-rule bg-white/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/admin" className="font-serif text-lg font-bold">
            E-Magazine admin
          </Link>
          <nav aria-label="Admin" className="flex gap-4 text-sm">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className="hover:text-accent">
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm text-muted">
            <a href="/vi" target="_blank" className="hover:text-accent">
              View site ↗
            </a>
            <span>{session.username}</span>
            <form action={logout}>
              <button type="submit" className={secondaryButtonClass}>
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">{children}</main>
    </div>
  );
}

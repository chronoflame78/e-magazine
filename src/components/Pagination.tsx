import Link from "next/link";
import { format, getMessages, type Locale } from "@/lib/i18n";

/** Page 1 is `basePath`; page n ≥ 2 is `basePath/page/n` (reading-pages D7). */
export function pagePath(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}/page/${page}`;
}

export function Pagination({ locale, basePath, page, totalPages }: { locale: Locale; basePath: string; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const m = getMessages(locale);
  return (
    <nav aria-label={m.pagination.label} className="mt-16 flex items-center justify-between border-t border-rule pt-6 text-sm">
      {page > 1 ? (
        <Link href={pagePath(basePath, page - 1)} rel="prev" className="hover:text-accent">
          ← {m.pagination.previous}
        </Link>
      ) : (
        <span />
      )}
      <span className="text-muted">{format(m.list.pageOf, { page, total: totalPages })}</span>
      {page < totalPages ? (
        <Link href={pagePath(basePath, page + 1)} rel="next" className="hover:text-accent" data-testid="next-page">
          {m.pagination.next} →
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

import { notFound, permanentRedirect } from "next/navigation";
import { PAGE_SIZE } from "@/lib/queries";

/**
 * Validates `/page/{n}`: n must be a whole number ≥ 2 (page 1 lives at the base URL,
 * so `/page/1` redirects there). Returns the page number.
 */
export function parsePageParam(n: string | undefined, basePath: string): number {
  if (n === undefined) return 1;
  if (!/^[1-9]\d*$/.test(n)) notFound();
  const page = Number(n);
  if (page === 1) permanentRedirect(basePath);
  return page;
}

/** 404s a page number past the end (page 1 of an empty list is fine). */
export function assertPageExists(page: number, total: number): number {
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (page > totalPages) notFound();
  return totalPages;
}

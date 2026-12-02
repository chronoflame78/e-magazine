import Link from "next/link";
import type { ReactNode } from "react";

/** "TRAVEL ━━━━━━━━" headings (reading-pages R3). `as` lets a page use it for its <h1>. */
export function SectionHeading({ children, href, linkLabel, as: Tag = "h2", size = "md" }: { children: ReactNode; href?: string; linkLabel?: string; as?: "h1" | "h2"; size?: "md" | "lg" }) {
  return (
    <div className="mb-8 flex items-center gap-6 sm:gap-8">
      <Tag className={`shrink-0 font-bold uppercase text-ink ${size === "lg" ? "text-3xl tracking-[0.15em] sm:text-[38px]" : "text-2xl tracking-[0.15em] sm:text-[30px]"}`}>
        {href ? (
          <Link href={href} className="hover:text-accent">
            {children}
          </Link>
        ) : (
          children
        )}
      </Tag>
      <span aria-hidden className="h-1 flex-1 bg-ink" />
      {href && linkLabel && (
        <Link href={href} className="shrink-0 text-xs uppercase tracking-[0.15em] text-muted hover:text-accent">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

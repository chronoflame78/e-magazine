import Link from "next/link";
import type { ReactNode } from "react";

/** A gold diamond and a red rule either side of the heading (reading-pages R3, R16). */
function Flourish({ flip }: { flip?: boolean }) {
  return (
    <span aria-hidden className={`flex min-w-6 flex-1 items-center gap-3 sm:gap-4 ${flip ? "flex-row-reverse" : ""}`}>
      <span className="h-px flex-1 bg-accent" />
      <span className="size-2 shrink-0 rotate-45 bg-gold" />
    </span>
  );
}

/** "━━ ◆ TRAVEL ◆ ━━" headings, centred, with "See all" underneath. `as` lets a page use it for its <h1>. */
export function SectionHeading({ children, href, linkLabel, as: Tag = "h2", size = "md" }: { children: ReactNode; href?: string; linkLabel?: string; as?: "h1" | "h2"; size?: "md" | "lg" }) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 sm:gap-4">
        <Flourish />
        <Tag className={`min-w-0 text-center font-bold uppercase text-ink ${size === "lg" ? "text-3xl tracking-[0.15em] sm:text-[38px]" : "text-2xl tracking-[0.15em] sm:text-[30px]"}`}>
          {href ? (
            <Link href={href} className="hover:text-accent">
              {children}
            </Link>
          ) : (
            children
          )}
        </Tag>
        <Flourish flip />
      </div>
      {href && linkLabel && (
        <p className="mt-2 text-center">
          <Link href={href} className="text-xs font-bold uppercase tracking-[0.15em] text-accent hover:text-accent-dark">
            {linkLabel}
          </Link>
        </p>
      )}
    </div>
  );
}

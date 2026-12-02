// Small form building blocks for the admin (server- and client-safe: no hooks).
import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded border border-rule bg-white px-3 py-2 text-sm text-ink shadow-xs focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent";
export const buttonClass =
  "inline-flex items-center gap-2 rounded bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-accent disabled:cursor-wait disabled:opacity-60";
export const secondaryButtonClass =
  "inline-flex items-center gap-2 rounded border border-rule bg-white px-3 py-1.5 text-sm text-ink hover:border-accent hover:text-accent";
export const dangerButtonClass =
  "inline-flex items-center gap-2 rounded border border-red-300 bg-white px-3 py-1.5 text-sm text-red-700 hover:bg-red-50";

export function Field({ label, name, error, hint, children }: { label: string; name: string; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={name} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && (
        <p id={`${name}-error`} role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
      {message}
    </p>
  );
}

export function StatusBadge({ status }: { status?: string }) {
  const styles: Record<string, string> = {
    published: "bg-green-100 text-green-800",
    draft: "bg-amber-100 text-amber-800",
    archived: "bg-stone-200 text-stone-700",
  };
  if (!status) return <span className="rounded px-2 py-0.5 text-xs text-muted">—</span>;
  return <span className={`rounded px-2 py-0.5 text-xs font-medium ${styles[status] ?? ""}`}>{status}</span>;
}

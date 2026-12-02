"use client";

// Choosing a photo: a dialog with the library grid and an "Upload new" tab, a field for
// hero images and portraits, and a shared list so a photo uploaded in one picker shows
// up in the others on the same page. Design: docs/features/media-library/design.md
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { PickedMedia } from "@/app/admin/actions";
import { MediaUpload } from "./MediaUpload";
import { secondaryButtonClass } from "./ui";

type Library = { items: PickedMedia[]; add: (m: PickedMedia) => void };
const LibraryContext = createContext<Library>({ items: [], add: () => {} });

export function MediaLibraryProvider({ initial, children }: { initial: PickedMedia[]; children: ReactNode }) {
  const [items, setItems] = useState(initial);
  return <LibraryContext.Provider value={{ items, add: (m) => setItems((list) => [m, ...list.filter((x) => x.id !== m.id)]) }}>{children}</LibraryContext.Provider>;
}

export function useMediaLibrary() {
  return useContext(LibraryContext);
}

/**
 * Modal picker. Rendered into <body> through a portal: it contains inputs and must stay
 * outside the article <form> (Enter would submit it).
 */
export function MediaPickerDialog({ open, onClose, onPick, title }: { open: boolean; onClose: () => void; onPick: (m: PickedMedia) => void; title: string }) {
  const { items, add } = useMediaLibrary();
  const [tab, setTab] = useState<"library" | "upload">("library");
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (open && d && !d.open) d.showModal();
  }, [open]);

  // Only rendered while open: nothing on the server, so no hydration mismatch.
  if (!open) return null;
  const shown = items.filter((m) => m.alt.toLowerCase().includes(query.trim().toLowerCase()));
  const tabClass = (active: boolean) => `rounded px-3 py-1.5 text-sm ${active ? "bg-ink text-paper" : "hover:bg-rule"}`;

  return createPortal(
    <dialog ref={dialog} onClose={onClose} aria-label={title} className="m-auto w-[min(56rem,95vw)] rounded-lg bg-paper p-0 text-ink shadow-xl backdrop:bg-black/40">
      <div className="flex items-center gap-2 border-b border-rule p-3">
        <h2 className="mr-auto font-serif text-lg font-bold">{title}</h2>
        <button type="button" className={tabClass(tab === "library")} onClick={() => setTab("library")}>
          Library
        </button>
        <button type="button" className={tabClass(tab === "upload")} onClick={() => setTab("upload")}>
          Upload new
        </button>
        <button type="button" className={secondaryButtonClass} onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>
      <div className="max-h-[75vh] overflow-y-auto p-4">
        {tab === "library" ? (
          <>
            <input
              type="search"
              placeholder="Search by alt text…"
              aria-label="Search photos"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mb-4 w-full rounded border border-rule bg-white px-3 py-2 text-sm"
            />
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {shown.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => onPick(m)} className="group block w-full text-left" title={m.alt}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
                    <img src={m.thumb} alt="" loading="lazy" className="aspect-[4/3] w-full rounded object-cover ring-accent group-hover:ring-2" />
                    <span className="mt-1 line-clamp-2 text-xs text-muted">{m.alt}</span>
                  </button>
                </li>
              ))}
            </ul>
            {shown.length === 0 && <p className="py-8 text-center text-sm text-muted">No photos{query ? " match" : " yet"}. Use “Upload new”.</p>}
          </>
        ) : (
          <MediaUpload
            onUploaded={(m) => {
              add(m);
              setTab("library");
              onPick(m);
            }}
          />
        )}
      </div>
    </dialog>,
    document.body,
  );
}

/** A form field holding one photo id (hero image, author portrait). */
export function MediaField({ name, label, initialId, error, hint }: { name: string; label: string; initialId: number | null; error?: string; hint?: string }) {
  const { items } = useMediaLibrary();
  const [id, setId] = useState(initialId);
  const [open, setOpen] = useState(false);
  const chosen = items.find((m) => m.id === id);
  return (
    <div className="space-y-1">
      <span className="block text-sm font-medium text-ink" id={`${name}-label`}>
        {label}
      </span>
      <input type="hidden" name={name} value={id ?? ""} />
      <div className="flex items-start gap-3">
        {chosen ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail
          <img src={chosen.thumb} alt={chosen.alt} className="h-24 w-32 rounded object-cover" />
        ) : (
          <div className="flex h-24 w-32 items-center justify-center rounded border border-dashed border-rule text-xs text-muted">No photo</div>
        )}
        <div className="flex flex-col gap-2">
          <button type="button" className={secondaryButtonClass} onClick={() => setOpen(true)} aria-describedby={`${name}-label`}>
            Choose…
          </button>
          {id && (
            <button type="button" className={secondaryButtonClass} onClick={() => setId(null)}>
              Remove
            </button>
          )}
        </div>
      </div>
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
      <MediaPickerDialog
        open={open}
        title={label}
        onClose={() => setOpen(false)}
        onPick={(m) => {
          setId(m.id);
          setOpen(false);
        }}
      />
    </div>
  );
}

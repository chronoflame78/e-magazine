import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteMediaAction, saveMediaAction } from "@/app/admin/actions";
import { DeleteButton, MediaForm } from "@/components/admin/forms";
import { getDb } from "@/db/client";
import { getMediaForEdit } from "@/lib/admin/media";
import { requireAdminPage } from "@/lib/auth/guard";
import { mediaUrl } from "@/lib/media";

export const metadata = { title: "Edit photo" };

export default async function EditMediaPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const media = await getMediaForEdit(await getDb(), Number((await params).id));
  if (!media) notFound();
  const { usage } = media;
  const used = usage.heroOf.length + usage.avatarOf.length + usage.bodyOf.length > 0;
  return (
    <>
      <p className="mb-2 text-sm">
        <Link href="/admin/media" className="text-muted hover:text-accent">
          ← Media
        </Link>
      </p>
      <h1 className="mb-6 font-serif text-2xl font-bold">{media.translations.vi?.alt || "Photo"}</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
          <img src={mediaUrl(media, 1600)} alt={media.translations.vi?.alt ?? ""} className="max-h-[60vh] w-auto rounded object-contain" />
          <MediaForm action={saveMediaAction} media={media} />
        </div>
        <aside className="space-y-6 text-sm">
          <section>
            <h2 className="mb-2 font-semibold">Used in</h2>
            {!used && <p className="text-muted">Nowhere yet.</p>}
            <ul className="space-y-1">
              {usage.heroOf.map((a) => (
                <li key={`hero-${a.id}`}>
                  Hero of <Link href={`/admin/articles/${a.id}`} className="text-accent hover:underline">{a.title}</Link>
                </li>
              ))}
              {usage.bodyOf.map((a) => (
                <li key={`body-${a.id}-${a.locale}`}>
                  In the text of <Link href={`/admin/articles/${a.id}`} className="text-accent hover:underline">{a.title}</Link> ({a.locale})
                </li>
              ))}
              {usage.avatarOf.map((a) => (
                <li key={`avatar-${a.id}`}>
                  Portrait of <Link href={`/admin/authors/${a.id}`} className="text-accent hover:underline">{a.name}</Link>
                </li>
              ))}
            </ul>
          </section>
          <section className="text-muted">
            <h2 className="mb-2 font-semibold text-ink">File</h2>
            <p>
              {media.width}×{media.height} px · {media.mimeType} · {(media.sizeBytes / 1024 / 1024).toFixed(1)} MB in total
            </p>
            <p>Sizes: {media.variantWidths.length ? media.variantWidths.map((w) => `${w} px`).join(", ") : "one file"}</p>
            <p className="break-all font-mono text-xs">{media.r2Key}</p>
          </section>
          <section className="border-t border-rule pt-6">
            {used ? (
              <p className="text-muted">To delete this photo, first remove it from the places above.</p>
            ) : (
              <DeleteButton action={deleteMediaAction} id={media.id} label="Delete photo" />
            )}
          </section>
        </aside>
      </div>
    </>
  );
}

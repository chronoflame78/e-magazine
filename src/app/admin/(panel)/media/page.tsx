import Link from "next/link";
import { MediaUploadPanel } from "@/components/admin/MediaUpload";
import { getDb } from "@/db/client";
import { listMediaForAdmin } from "@/lib/admin/media";
import { requireAdminPage } from "@/lib/auth/guard";
import { mediaUrl } from "@/lib/media";

export const metadata = { title: "Media" };

export default async function MediaLibraryPage() {
  await requireAdminPage();
  const items = await listMediaForAdmin(await getDb());
  return (
    <>
      <h1 className="mb-6 font-serif text-2xl font-bold">Media</h1>
      <details className="mb-8 rounded border border-rule bg-white/60 p-5" open={items.length === 0}>
        <summary className="cursor-pointer font-medium">Upload a photo</summary>
        <div className="mt-4">
          <MediaUploadPanel />
        </div>
      </details>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((m) => (
          <li key={m.id}>
            <Link href={`/admin/media/${m.id}`} prefetch={false} className="group block">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail */}
              <img src={mediaUrl(m, 480)} alt={m.alt} loading="lazy" className="aspect-[4/3] w-full rounded object-cover ring-accent group-hover:ring-2" />
              <span className="mt-1 line-clamp-2 text-sm">{m.alt || <em className="text-muted">No alt text</em>}</span>
              <span className="text-xs text-muted">
                {m.width}×{m.height} · {m.uses === 0 ? "not used" : `used in ${m.uses} place${m.uses === 1 ? "" : "s"}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p className="py-12 text-center text-muted">No photos yet.</p>}
    </>
  );
}

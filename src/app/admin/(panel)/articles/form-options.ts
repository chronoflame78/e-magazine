import { getDb } from "@/db/client";
import { getArticleFormOptions } from "@/lib/admin/queries";
import { mediaUrl } from "@/lib/media";

/** Picker options for the article form, with image URLs resolved on the server. */
export async function loadArticleFormOptions() {
  const options = await getArticleFormOptions(await getDb());
  return { ...options, media: options.media.map((m) => ({ id: m.id, label: m.label, url: mediaUrl(m.r2Key) })) };
}

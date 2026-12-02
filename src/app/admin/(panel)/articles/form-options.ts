import { getDb } from "@/db/client";
import { loadPickerMedia } from "@/lib/admin/picker";
import { getArticleFormOptions } from "@/lib/admin/queries";

/** Picker options for the article form, with image URLs resolved on the server. */
export async function loadArticleFormOptions() {
  const db = await getDb();
  const [options, media] = await Promise.all([getArticleFormOptions(db), loadPickerMedia(db)]);
  return { ...options, media };
}

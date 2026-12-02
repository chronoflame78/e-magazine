// Photos for the admin pickers, with URLs resolved on the server (MEDIA_BASE_URL).
import type { PickedMedia } from "@/app/admin/actions";
import { mediaUrl } from "@/lib/media";
import type { Queryable } from "@/lib/queries/public";
import { listMediaForAdmin } from "./media";

export async function loadPickerMedia(db: Queryable): Promise<PickedMedia[]> {
  return (await listMediaForAdmin(db)).map((m) => ({ id: m.id, alt: m.alt, thumb: mediaUrl(m, 480), preview: mediaUrl(m, 960) }));
}

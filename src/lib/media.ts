// Public URL for a media file stored under `r2Key`.
// Locally MEDIA_BASE_URL=/dev-media (files in public/dev-media/); in production it will
// point at the R2 bucket's public domain (media feature).
import { appEnv } from "./env";

export function mediaUrl(r2Key: string): string {
  const base = (appEnv().MEDIA_BASE_URL ?? "/dev-media").replace(/\/+$/, "");
  return `${base}/${r2Key}`;
}

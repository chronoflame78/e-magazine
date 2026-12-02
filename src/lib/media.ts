// Public URLs for media (media-library D4, D5). MEDIA_BASE_URL is "/media" (the Worker's
// image route) or, once a custom domain is connected to the bucket, that domain.
import { appEnv } from "./env";
import { mediaPath, type MediaRef } from "./media-shared";

function base(): string {
  return (appEnv().MEDIA_BASE_URL ?? "/media").replace(/\/+$/, "");
}

/** URL of the stored size best suited to `width` (the largest when omitted). */
export function mediaUrl(ref: MediaRef, width?: number): string {
  return `${base()}/${mediaPath(ref, width)}`;
}

/** `srcset` listing every stored size; undefined for single-file media (seed SVGs). */
export function mediaSrcSet(ref: MediaRef): string | undefined {
  if (ref.variantWidths.length === 0) return undefined;
  return [...ref.variantWidths]
    .sort((a, b) => a - b)
    .map((w) => `${base()}/${ref.r2Key}/${w} ${w}w`)
    .join(", ");
}

/** Size used for Open Graph / JSON-LD images (Routes and SEO). */
export const SHARE_IMAGE_WIDTH = 1600;

/** Open Graph image: URL plus its real dimensions. */
export function shareImage(image: MediaRef & { width: number; height: number }) {
  const url = mediaUrl(image, SHARE_IMAGE_WIDTH);
  const stored = image.variantWidths.length ? Number(url.split("/").pop()) : image.width;
  const width = Math.min(stored, image.width);
  return { url, width, height: Math.round((image.height * width) / image.width) };
}

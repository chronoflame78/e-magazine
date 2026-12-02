// Media rules shared by the browser (upload form) and the server (upload route, actions).
// Pure: no environment access. Design: docs/features/media-library/design.md
import { slugify } from "./slug.ts"; // extension: also loaded by Node (scripts/seed.ts)

/** Standard sizes (D1). An upload stores the ones narrower than the photo, plus its own width (≤ 2400). */
export const VARIANT_WIDTHS = [480, 960, 1600, 2400] as const;
export const MAX_VARIANT_WIDTH = 2400;
export const MIN_UPLOAD_WIDTH = 480;
/** Per stored size (D2). */
export const MAX_VARIANT_BYTES = 10 * 1024 * 1024;
/** Input file limits, checked in the browser before resizing (D10). */
export const MAX_INPUT_BYTES = 40 * 1024 * 1024;
export const MAX_INPUT_PIXELS = 60_000_000;

/** Upload keys: "YYYY/MM/<slug>-<8 hex>". Seed keys ("seed/...") never come through upload. */
export const KEY_PATTERN = /^\d{4}\/(0[1-9]|1[0-2])\/[a-z0-9]+(?:-[a-z0-9]+)*-[0-9a-f]{8}$/;

export const UPLOAD_TYPES = ["image/webp", "image/jpeg"] as const;
export type UploadType = (typeof UPLOAD_TYPES)[number];

export type MediaRef = { r2Key: string; variantWidths: number[] };

export function isValidKey(key: string): boolean {
  return KEY_PATTERN.test(key);
}

export function isValidVariantWidth(width: number): boolean {
  return Number.isInteger(width) && width >= 1 && width <= MAX_VARIANT_WIDTH;
}

/** Widths to store for a photo `originalWidth` pixels wide. */
export function variantWidthsFor(originalWidth: number): number[] {
  const top = Math.min(Math.floor(originalWidth), MAX_VARIANT_WIDTH);
  return [...VARIANT_WIDTHS.filter((w) => w < top), top];
}

/** A new upload key from the file name, e.g. "2026/12/hoi-an-lanterns-3f9a01c2". */
export function makeKey(fileName: string, now: Date, randomHex: string): string {
  const base = slugify(fileName.replace(/\.[a-z0-9]+$/i, "")).slice(0, 60).replace(/-+$/, "") || "photo";
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${now.getUTCFullYear()}/${month}/${base}-${randomHex}`;
}

/** Object path of the stored size best suited to `width` (smallest ≥ width, else the largest). */
export function mediaPath(ref: MediaRef, width?: number): string {
  const widths = [...ref.variantWidths].sort((a, b) => a - b);
  if (widths.length === 0) return ref.r2Key;
  const chosen = (width && widths.find((w) => w >= width)) || widths[widths.length - 1];
  return `${ref.r2Key}/${chosen}`;
}

/** Every R2 object belonging to a media row. */
export function mediaObjectKeys(ref: MediaRef): string[] {
  return ref.variantWidths.length ? ref.variantWidths.map((w) => `${ref.r2Key}/${w}`) : [ref.r2Key];
}

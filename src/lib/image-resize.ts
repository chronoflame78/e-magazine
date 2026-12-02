// Browser-only: turns a chosen photo into the stored sizes (media-library D1). Decoding
// applies the EXIF rotation; re-encoding drops all metadata (including GPS position).
import { MAX_INPUT_BYTES, MAX_INPUT_PIXELS, MIN_UPLOAD_WIDTH, variantWidthsFor, type UploadType } from "./media-shared";

export type Variant = { width: number; height: number; blob: Blob };
export type Variants = { type: UploadType; width: number; height: number; variants: Variant[] };

export class ResizeError extends Error {}

const WEBP_QUALITY = 0.82;
const JPEG_QUALITY = 0.85;

function encode(canvas: HTMLCanvasElement, type: UploadType, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function makeVariants(file: File): Promise<Variants> {
  if (file.size > MAX_INPUT_BYTES) throw new ResizeError("This file is over 40 MB. Export a smaller version first.");
  if (file.type && !file.type.startsWith("image/")) throw new ResizeError("Choose a photo (JPEG, PNG or WebP).");
  if (file.type === "image/svg+xml") throw new ResizeError("SVG files can't be uploaded. Use JPEG, PNG or WebP.");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new ResizeError("This browser can't open this file. Export it as JPEG first (iPhone HEIC photos only open in Safari).");
  }
  try {
    const { width, height } = bitmap;
    if (width * height > MAX_INPUT_PIXELS) throw new ResizeError("This photo is over 60 megapixels. Export a smaller version first.");
    if (width < MIN_UPLOAD_WIDTH) throw new ResizeError(`This photo is ${width} px wide; it needs to be at least ${MIN_UPLOAD_WIDTH} px.`);

    let type: UploadType = "image/webp";
    const variants: Variant[] = [];
    // Largest first: it decides whether this browser can make WebP.
    for (const w of variantWidthsFor(width).reverse()) {
      const h = Math.max(1, Math.round((height * w) / width));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const context = canvas.getContext("2d");
      if (!context) throw new ResizeError("This browser can't resize photos.");
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      if (type === "image/jpeg") {
        context.fillStyle = "#fff"; // JPEG has no transparency
        context.fillRect(0, 0, w, h);
      }
      context.drawImage(bitmap, 0, 0, w, h);
      let blob = await encode(canvas, type, type === "image/webp" ? WEBP_QUALITY : JPEG_QUALITY);
      if (type === "image/webp" && blob?.type !== "image/webp") {
        // No WebP encoder (older Safari): use JPEG for every size of this photo.
        type = "image/jpeg";
        context.globalCompositeOperation = "destination-over";
        context.fillStyle = "#fff";
        context.fillRect(0, 0, w, h);
        blob = await encode(canvas, type, JPEG_QUALITY);
      }
      if (!blob) throw new ResizeError("This browser couldn't encode the photo.");
      variants.push({ width: w, height: h, blob });
    }
    variants.reverse();
    const largest = variants[variants.length - 1];
    return { type, width: largest.width, height: largest.height, variants };
  } finally {
    bitmap.close();
  }
}

/** 8 random hex characters for the key. */
export function randomHex(): string {
  return [...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

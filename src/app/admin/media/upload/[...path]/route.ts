// Upload of one stored size: PUT /admin/media/upload/<key>/<width>, raw bytes
// (media-library D2). No multipart parsing, so it stays around 1 ms of CPU.
// The metadata row is created afterwards by createMediaAction (D3).
import { adminSessionForRoute } from "@/lib/auth/guard";
import { appEnv } from "@/lib/env";
import { sniffImage } from "@/lib/image-sniff";
import { isValidKey, isValidVariantWidth, MAX_VARIANT_BYTES, UPLOAD_TYPES } from "@/lib/media-shared";

export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function PUT(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (!(await adminSessionForRoute(request))) return fail(401, "Not signed in.");

  const { path } = await params;
  const widthText = path.at(-1) ?? "";
  const width = Number(widthText);
  const key = path.slice(0, -1).join("/");
  if (!isValidKey(key) || !isValidVariantWidth(width) || String(width) !== widthText) return fail(400, "Invalid upload address.");

  const declared = Number(request.headers.get("content-length"));
  if (!declared || declared > MAX_VARIANT_BYTES) return fail(413, "Each size must be under 10 MB.");
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_VARIANT_BYTES) return fail(413, "Each size must be under 10 MB.");

  const image = sniffImage(bytes);
  if (!image || !UPLOAD_TYPES.includes(image.type as (typeof UPLOAD_TYPES)[number])) return fail(400, "Not a complete WebP or JPEG image.");
  if (image.width !== width) return fail(400, `The image is ${image.width} px wide, not ${width}.`);

  const bucket = appEnv().MEDIA_BUCKET;
  if (!bucket) return fail(500, "The media bucket isn't configured.");
  const objectKey = `${key}/${width}`;
  if (await bucket.head(objectKey)) return fail(409, "This file already exists.");
  await bucket.put(objectKey, bytes, {
    httpMetadata: { contentType: image.type },
    customMetadata: { width: String(image.width), height: String(image.height) },
  });
  return Response.json({ width: image.width, height: image.height, type: image.type, size: bytes.length }, { status: 201 });
}

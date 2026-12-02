// Public images, streamed from the media bucket (media-library D4). Keys contain a random
// part and are never overwritten, so responses are cached by browsers for a year.
import { appEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

const IMMUTABLE = "public, max-age=31536000, immutable";
// Defence in depth for the seed SVGs: an image response can never run script.
const CSP = "default-src 'none'; style-src 'unsafe-inline'; sandbox";

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=300", "Content-Type": "text/plain" } });
}

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const key = path.join("/");
  if (!key || key.length > 300 || path.some((p) => p === "" || p === "." || p === "..")) return notFound();
  const bucket = appEnv().MEDIA_BUCKET;
  if (!bucket) return notFound();

  const object = await bucket.get(key, { onlyIf: request.headers });
  if (!object) return notFound();
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("ETag", object.httpEtag);
  headers.set("Cache-Control", IMMUTABLE);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Content-Security-Policy", CSP);
  // A failed precondition (If-None-Match matched) returns the object without a body.
  if (!("body" in object)) return new Response(null, { status: 304, headers });
  return new Response(object.body, { headers });
}

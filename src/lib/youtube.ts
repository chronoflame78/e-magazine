// YouTube embeds (reading-pages R13). Pure, no imports: also loaded by Node (scripts/seed.ts)
// through the renderer.

/** A YouTube video id: exactly 11 characters from this set. Anything else is refused. */
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

/** The only host we ever embed from; the browser never supplies a URL. */
export const YOUTUBE_EMBED_BASE = "https://www.youtube-nocookie.com/embed/";

export function isYoutubeId(value: unknown): value is string {
  return typeof value === "string" && VIDEO_ID.test(value);
}

const HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be", "www.youtube-nocookie.com", "youtube-nocookie.com"]);

/**
 * The video id in a YouTube link (watch, youtu.be, shorts, embed, live), or a bare id.
 * Returns null for anything else, including other sites.
 */
export function youtubeId(input: string): string | null {
  const text = input.trim();
  if (isYoutubeId(text)) return text;
  let url: URL;
  try {
    url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!HOSTS.has(url.hostname.toLowerCase())) return null;
  const parts = url.pathname.split("/").filter(Boolean);
  const candidate =
    url.hostname.toLowerCase() === "youtu.be"
      ? parts[0]
      : parts[0] === "watch"
        ? url.searchParams.get("v")
        : ["shorts", "embed", "live", "v"].includes(parts[0] ?? "")
          ? parts[1]
          : null;
  return isYoutubeId(candidate) ? candidate : null;
}

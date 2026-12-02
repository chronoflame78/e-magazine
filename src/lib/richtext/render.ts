// Tiptap JSON → HTML for article bodies, safe by construction: only allow-listed nodes
// and marks produce markup, all text is escaped, and no HTML is ever parsed.
// Design: docs/features/admin/design.md (D7); images: docs/features/media-library/design.md (D6)
// Relative import with extension: also loaded directly by Node (scripts/seed.ts).
import { mediaPath, type MediaRef } from "../media-shared.ts";
import { isYoutubeId, YOUTUBE_EMBED_BASE } from "../youtube.ts";

export type RichTextNode = {
  type?: unknown;
  attrs?: Record<string, unknown>;
  content?: unknown;
  text?: unknown;
  marks?: unknown;
};

export const MAX_DEPTH = 20;

/** A photo as a body image needs it, in the article's language. */
export type BodyImage = MediaRef & { width: number; height: number; alt: string; caption: string | null; credit: string | null };
type RenderOptions = { images?: ReadonlyMap<number, BodyImage> };

/**
 * Body HTML is stored, so it always uses the Worker's own /media route, never
 * MEDIA_BASE_URL: those URLs keep working if the base later moves to a custom domain.
 */
const BODY_MEDIA_BASE = "/media";
/** The article text column is about 680 px wide (reading-pages D15). */
const BODY_IMAGE_SIZES = "(min-width: 768px) 680px, 100vw";

/** The media id of an image node, or null. The only attribute the server trusts (D6). */
export function imageNodeId(node: RichTextNode): number | null {
  const id = Number(node.attrs?.mediaId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Every media id used by image nodes in a document, in order, without duplicates. */
export function collectImageIds(doc: unknown): number[] {
  const ids: number[] = [];
  const walk = (node: RichTextNode, depth: number) => {
    if (!node || typeof node !== "object" || depth > MAX_DEPTH) return;
    if (node.type === "image") {
      const id = imageNodeId(node);
      if (id && !ids.includes(id)) ids.push(id);
    }
    for (const child of children(node)) walk(child, depth + 1);
  };
  walk(doc as RichTextNode, 0);
  return ids;
}

/**
 * A YouTube video (reading-pages R13): only the 11-character id is trusted, the host is
 * ours, and the player loads lazily without cookies until the reader presses play.
 */
function renderYoutube(node: RichTextNode): string {
  const id = node.attrs?.videoId;
  if (!isYoutubeId(id)) return "";
  const caption = typeof node.attrs?.caption === "string" ? node.attrs.caption.trim().slice(0, 300) : "";
  return (
    `<figure class="video"><iframe src="${YOUTUBE_EMBED_BASE}${id}" title="${escapeHtml(caption || "YouTube video")}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>` +
    (caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : "") +
    "</figure>"
  );
}

function renderImage(image: BodyImage): string {
  const url = (width?: number) => `${BODY_MEDIA_BASE}/${mediaPath(image, width)}`;
  const widths = [...image.variantWidths].sort((a, b) => a - b);
  const srcset = widths.length ? ` srcset="${widths.map((w) => `${url(w)} ${w}w`).join(", ")}" sizes="${BODY_IMAGE_SIZES}"` : "";
  const caption = [image.caption, image.credit].filter(Boolean).map((t) => escapeHtml(t!));
  return (
    `<figure><img src="${escapeHtml(url(960))}"${srcset} alt="${escapeHtml(image.alt)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async">` +
    (caption.length ? `<figcaption>${caption.join(" · ")}</figcaption>` : "") +
    "</figure>"
  );
}

export class RichTextError extends Error {}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** http(s), mailto, or a site-relative path. Anything else (javascript:, data:, //host) is refused. */
export function safeHref(href: unknown): string | null {
  if (typeof href !== "string") return null;
  const value = href.trim();
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:") return url.toString();
  } catch {
    return null;
  }
  return null;
}

function children(node: RichTextNode): RichTextNode[] {
  return Array.isArray(node.content) ? (node.content as RichTextNode[]) : [];
}

function renderText(node: RichTextNode): string {
  if (typeof node.text !== "string") return "";
  let html = escapeHtml(node.text);
  const marks = Array.isArray(node.marks) ? (node.marks as RichTextNode[]) : [];
  // Wrap innermost first so the output nests consistently.
  for (const mark of marks) {
    if (mark?.type === "bold") html = `<strong>${html}</strong>`;
    else if (mark?.type === "italic") html = `<em>${html}</em>`;
    else if (mark?.type === "link") {
      const href = safeHref(mark.attrs?.href);
      if (!href) continue; // unsafe link: keep the text, drop the link
      const external = href.startsWith("http://") || href.startsWith("https://");
      html = `<a href="${escapeHtml(href)}"${external ? ' rel="noopener noreferrer"' : ""}>${html}</a>`;
    }
    // any other mark (strike, code, underline…): text kept, mark dropped
  }
  return html;
}

function renderNode(node: RichTextNode, depth: number, options: RenderOptions): string {
  if (depth > MAX_DEPTH) throw new RichTextError("The document is nested too deeply.");
  if (!node || typeof node !== "object") return "";
  const inner = () => children(node).map((child) => renderNode(child, depth + 1, options)).join("");

  switch (node.type) {
    case "doc":
      return inner();
    case "text":
      return renderText(node);
    case "paragraph":
      return `<p>${inner()}</p>`;
    case "heading": {
      const level = node.attrs?.level === 3 ? 3 : 2; // h1 is the article title; only h2/h3 in bodies
      return `<h${level}>${inner()}</h${level}>`;
    }
    case "bulletList":
      return `<ul>${inner()}</ul>`;
    case "orderedList": {
      const start = Number(node.attrs?.start);
      return Number.isInteger(start) && start > 1 ? `<ol start="${start}">${inner()}</ol>` : `<ol>${inner()}</ol>`;
    }
    case "listItem":
      return `<li>${inner()}</li>`;
    case "blockquote":
      return `<blockquote>${inner()}</blockquote>`;
    case "hardBreak":
      return "<br>";
    case "horizontalRule":
      return "<hr>";
    case "youtube":
      return renderYoutube(node);
    case "image": {
      // Everything comes from the database row; an unknown id renders nothing.
      const id = imageNodeId(node);
      const image = id ? options.images?.get(id) : undefined;
      return image ? renderImage(image) : "";
    }
    default:
      // Unknown node (code block, anything injected):
      // keep its text content, drop its markup.
      return inner();
  }
}

/**
 * Renders a Tiptap document. Throws RichTextError for malformed input. Image nodes need
 * `options.images` (keyed by media id); without it they render nothing.
 */
export function renderRichText(doc: unknown, options: RenderOptions = {}): string {
  if (!doc || typeof doc !== "object" || (doc as RichTextNode).type !== "doc") {
    throw new RichTextError("The article body is not a valid document.");
  }
  return renderNode(doc as RichTextNode, 0, options);
}

/** An empty document, for new translations. */
export const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

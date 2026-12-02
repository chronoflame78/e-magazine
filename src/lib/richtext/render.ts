// Tiptap JSON → HTML for article bodies, safe by construction: only allow-listed nodes
// and marks produce markup, all text is escaped, and no HTML is ever parsed.
// Design: docs/features/admin/design.md (D7)

export type RichTextNode = {
  type?: unknown;
  attrs?: Record<string, unknown>;
  content?: unknown;
  text?: unknown;
  marks?: unknown;
};

export const MAX_DEPTH = 20;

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

function renderNode(node: RichTextNode, depth: number): string {
  if (depth > MAX_DEPTH) throw new RichTextError("The document is nested too deeply.");
  if (!node || typeof node !== "object") return "";
  const inner = () => children(node).map((child) => renderNode(child, depth + 1)).join("");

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
    default:
      // Unknown node (code block, image before the media library, anything injected):
      // keep its text content, drop its markup.
      return inner();
  }
}

/** Renders a Tiptap document. Throws RichTextError for malformed input. */
export function renderRichText(doc: unknown): string {
  if (!doc || typeof doc !== "object" || (doc as RichTextNode).type !== "doc") {
    throw new RichTextError("The article body is not a valid document.");
  }
  return renderNode(doc as RichTextNode, 0);
}

/** An empty document, for new translations. */
export const EMPTY_DOC = { type: "doc", content: [{ type: "paragraph" }] };

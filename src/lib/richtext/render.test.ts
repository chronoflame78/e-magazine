import { describe, expect, it } from "vitest";
import { MAX_DEPTH, renderRichText, RichTextError, safeHref } from "./render";

const doc = (...content: unknown[]) => ({ type: "doc", content });
const p = (...content: unknown[]) => ({ type: "paragraph", content });
const text = (t: string, marks?: unknown[]) => ({ type: "text", text: t, marks });

describe("renderRichText", () => {
  it("renders the allowed structure", () => {
    const html = renderRichText(
      doc(
        { type: "heading", attrs: { level: 2 }, content: [text("Phố cổ")] },
        p(text("Đèn "), text("lồng", [{ type: "bold" }]), text(" và "), text("phở", [{ type: "italic" }])),
        { type: "bulletList", content: [{ type: "listItem", content: [p(text("một"))] }] },
        { type: "orderedList", attrs: { start: 3 }, content: [{ type: "listItem", content: [p(text("ba"))] }] },
        { type: "blockquote", content: [p(text("trích dẫn"))] },
        p(text("a"), { type: "hardBreak" }, text("b")),
        { type: "horizontalRule" },
      ),
    );
    expect(html).toBe(
      "<h2>Phố cổ</h2><p>Đèn <strong>lồng</strong> và <em>phở</em></p><ul><li><p>một</p></li></ul>" +
        '<ol start="3"><li><p>ba</p></li></ol><blockquote><p>trích dẫn</p></blockquote><p>a<br>b</p><hr>',
    );
  });

  it("escapes all text, so markup in content is just text", () => {
    expect(renderRichText(doc(p(text('<script>alert("x")</script> & \'q\''))))).toBe(
      "<p>&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;q&#39;</p>",
    );
  });

  it("keeps safe links and marks external ones", () => {
    expect(renderRichText(doc(p(text("site", [{ type: "link", attrs: { href: "/vi/hoi-an-ve-dem" } }]))))).toBe(
      '<p><a href="/vi/hoi-an-ve-dem">site</a></p>',
    );
    expect(renderRichText(doc(p(text("ext", [{ type: "link", attrs: { href: "https://example.com/a?b=1&c=2" } }]))))).toBe(
      '<p><a href="https://example.com/a?b=1&amp;c=2" rel="noopener noreferrer">ext</a></p>',
    );
  });

  it.each(["javascript:alert(1)", "JavaScript:alert(1)", " javascript:alert(1)", "data:text/html,<b>x</b>", "//evil.example", "vbscript:x", 42, null])(
    "drops the link but keeps the text for unsafe href %j",
    (href) => {
      expect(renderRichText(doc(p(text("click", [{ type: "link", attrs: { href } }]))))).toBe("<p>click</p>");
    },
  );

  it("cannot be tricked into emitting attributes through link quotes", () => {
    const html = renderRichText(doc(p(text("x", [{ type: "link", attrs: { href: 'https://a.example/"onmouseover="alert(1)' } }]))));
    expect(html).not.toContain('"onmouseover');
    expect(html).toContain("%22onmouseover=%22");
  });

  it("drops unknown nodes and marks but keeps their text", () => {
    expect(
      renderRichText(doc({ type: "codeBlock", content: [text("<b>")] }, { type: "image", attrs: { src: "x" } }, p(text("s", [{ type: "strike" }, { type: "evil" }])))),
    ).toBe("&lt;b&gt;<p>s</p>");
  });

  it("only uses h2/h3 for headings", () => {
    expect(renderRichText(doc({ type: "heading", attrs: { level: 1 }, content: [text("t")] }))).toBe("<h2>t</h2>");
    expect(renderRichText(doc({ type: "heading", attrs: { level: 3 }, content: [text("t")] }))).toBe("<h3>t</h3>");
  });

  it("ignores non-text text and odd values", () => {
    expect(renderRichText(doc(p({ type: "text", text: { toString: () => "<x>" } }), null, "str", p()))).toBe("<p></p><p></p>");
  });

  it("rejects things that aren't a document", () => {
    for (const bad of [null, "doc", { type: "paragraph" }, []]) expect(() => renderRichText(bad)).toThrow(RichTextError);
  });

  it("rejects documents nested too deeply", () => {
    let node: unknown = text("deep");
    for (let i = 0; i <= MAX_DEPTH + 1; i++) node = { type: "blockquote", content: [node] };
    expect(() => renderRichText(doc(node))).toThrow(RichTextError);
  });
});

describe("safeHref", () => {
  it.each([
    ["https://a.example", "https://a.example/"],
    ["http://a.example/x", "http://a.example/x"],
    ["mailto:a@b.example", "mailto:a@b.example"],
    ["/vi/x", "/vi/x"],
  ])("allows %s", (input, out) => expect(safeHref(input)).toBe(out));
  it.each(["//a.example", "ftp://a.example", "javascript:x", "", "relative/path"])("refuses %j", (input) => expect(safeHref(input)).toBeNull());
});

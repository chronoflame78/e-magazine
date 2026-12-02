import { describe, expect, it } from "vitest";
import { MAX_DEPTH, renderRichText, RichTextError, safeHref, collectImageIds } from "./render";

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

describe("image nodes (media-library D6)", () => {
  const photo = {
    r2Key: "2026/12/pho-00000000",
    variantWidths: [480, 960, 1600],
    width: 1600,
    height: 1067,
    alt: 'Bát phở "ngon" <b>',
    caption: "Phở & quẩy",
    credit: "<An>",
  };
  const doc = (attrs: Record<string, unknown>) => ({ type: "doc", content: [{ type: "image", attrs }] });

  it("renders a figure from the database data, escaping alt, caption and credit", () => {
    const html = renderRichText(doc({ mediaId: 7 }), { images: new Map([[7, photo]]) });
    expect(html).toBe(
      '<figure><img src="/media/2026/12/pho-00000000/960" srcset="/media/2026/12/pho-00000000/480 480w, /media/2026/12/pho-00000000/960 960w, /media/2026/12/pho-00000000/1600 1600w" sizes="(min-width: 768px) 680px, 100vw" alt="Bát phở &quot;ngon&quot; &lt;b&gt;" width="1600" height="1067" loading="lazy" decoding="async">' +
        "<figcaption>Phở &amp; quẩy · &lt;An&gt;</figcaption></figure>",
    );
  });

  it("ignores every attribute except mediaId", () => {
    const html = renderRichText(doc({ mediaId: 7, src: "javascript:alert(1)", alt: "x\" onerror=\"alert(1)", onerror: "alert(1)" }), {
      images: new Map([[7, { ...photo, caption: null, credit: null }]]),
    });
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("figcaption");
  });

  it("drops images whose id is unknown, missing or malformed", () => {
    const images = new Map([[7, photo]]);
    for (const attrs of [{ mediaId: 8 }, {}, { mediaId: "7; drop" }, { mediaId: -7 }, { mediaId: 7.5 }]) {
      expect(renderRichText(doc(attrs), { images }), JSON.stringify(attrs)).toBe("");
    }
    expect(renderRichText(doc({ mediaId: 7 }))).toBe(""); // no images passed
  });

  it("renders single-file media (seed SVGs) without srcset", () => {
    const html = renderRichText(doc({ mediaId: 1 }), { images: new Map([[1, { ...photo, r2Key: "seed/pho-bo.svg", variantWidths: [] }]]) });
    expect(html).toContain('src="/media/seed/pho-bo.svg"');
    expect(html).not.toContain("srcset");
  });

  it("collects image ids in order, once each, including nested ones", () => {
    const d = {
      type: "doc",
      content: [
        { type: "image", attrs: { mediaId: 3 } },
        { type: "blockquote", content: [{ type: "image", attrs: { mediaId: 5 } }] },
        { type: "image", attrs: { mediaId: 3 } },
        { type: "image", attrs: { mediaId: "nope" } },
      ],
    };
    expect(collectImageIds(d)).toEqual([3, 5]);
  });
});

describe("youtube nodes (reading-pages R13)", () => {
  const doc = (attrs: Record<string, unknown>) => ({ type: "doc", content: [{ type: "youtube", attrs }] });

  it("embeds a valid id from youtube-nocookie.com, lazily, with an escaped caption", () => {
    expect(renderRichText(doc({ videoId: "dQw4w9WgXcQ", caption: 'Hạ Long <"bay">' }))).toBe(
      '<figure class="video"><iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ" title="Hạ Long &lt;&quot;bay&quot;&gt;" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>' +
        "<figcaption>Hạ Long &lt;&quot;bay&quot;&gt;</figcaption></figure>",
    );
    expect(renderRichText(doc({ videoId: "dQw4w9WgXcQ" }))).toContain('title="YouTube video"');
  });

  it("renders nothing for anything but an 11-character id", () => {
    for (const videoId of ["dQw4w9WgXc", "dQw4w9WgXcQQ", "dQw4w9WgX/Q", 'dQw4w9WgX"Q', "javascript:", "https://evil.example/x", "dQw4w9WgXc?", null, 12345678901]) {
      expect(renderRichText(doc({ videoId })), String(videoId)).toBe("");
    }
  });

  it("ignores any URL or host the document tries to supply", () => {
    const html = renderRichText(doc({ videoId: "dQw4w9WgXcQ", src: "https://evil.example/embed", host: "evil.example", onload: "alert(1)" }));
    expect(html).not.toContain("evil");
    expect(html).not.toContain("onload");
  });
});

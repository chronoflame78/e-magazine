"use client";

// Tiptap editor (browser only). It offers exactly what the server renderer allows
// (src/lib/richtext/render.ts): h2/h3, bold, italic, links, lists, quotes, rules.
// The document is posted as JSON in a hidden input; the server builds the HTML.
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useState } from "react";

type Props = { name: string; initial: unknown; label: string };

export function RichTextEditor({ name, initial, label }: Props) {
  const [json, setJson] = useState(() => JSON.stringify(initial ?? { type: "doc", content: [{ type: "paragraph" }] }));
  const editor = useEditor({
    immediatelyRender: false, // rendered on the server first; avoid hydration mismatch
    extensions: [
      StarterKit.configure({
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", protocols: ["http", "https", "mailto"] },
      }),
    ],
    content: (initial as object) ?? undefined,
    editorProps: {
      attributes: {
        class: "article-body prose prose-lg max-w-none min-h-[24rem] px-4 py-3 font-serif focus:outline-none",
        "aria-label": label,
      },
    },
    onUpdate: ({ editor: e }) => setJson(JSON.stringify(e.getJSON())),
  });

  const button = (text: string, active: boolean, onClick: () => void, title: string) => (
    <button
      type="button"
      title={title}
      aria-pressed={active}
      onClick={onClick}
      className={`rounded px-2 py-1 text-sm ${active ? "bg-ink text-paper" : "text-ink hover:bg-rule"}`}
    >
      {text}
    </button>
  );

  const setLink = () => {
    if (!editor) return;
    const previous = editor.getAttributes("link").href as string | undefined;
    const href = window.prompt("Link address (https://…, mailto:…, or /vi/…). Leave empty to remove.", previous ?? "https://");
    if (href === null) return;
    if (href.trim() === "") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: href.trim() }).run();
  };

  return (
    <div className="rounded border border-rule bg-white">
      <input type="hidden" name={name} value={json} />
      <div className="flex flex-wrap gap-1 border-b border-rule p-1" role="toolbar" aria-label={`${label} formatting`}>
        {editor && (
          <>
            {button("H2", editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), "Heading")}
            {button("H3", editor.isActive("heading", { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), "Subheading")}
            {button("B", editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), "Bold")}
            {button("I", editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), "Italic")}
            {button("Link", editor.isActive("link"), setLink, "Link")}
            {button("• List", editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), "Bulleted list")}
            {button("1. List", editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), "Numbered list")}
            {button("Quote", editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), "Quote")}
            {button("—", false, () => editor.chain().focus().setHorizontalRule().run(), "Divider")}
            {button("↶", false, () => editor.chain().focus().undo().run(), "Undo")}
            {button("↷", false, () => editor.chain().focus().redo().run(), "Redo")}
          </>
        )}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

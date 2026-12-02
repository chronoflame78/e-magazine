"use client";

// Upload form: pick a photo, describe it, then the browser resizes it, uploads each size
// to /admin/media/upload/... and saves the metadata (media-library D1–D3).
// Deliberately not a <form> and its inputs have no `name`: it is also shown inside the
// article form's picker dialog, and must never submit (or be submitted with) that form.
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createMediaAction, type PickedMedia } from "@/app/admin/actions";
import { makeVariants, randomHex, ResizeError } from "@/lib/image-resize";
import { makeKey } from "@/lib/media-shared";
import { buttonClass, Field, FormError, inputClass } from "./ui";

type Fields = { "vi.alt": string; "en.alt": string; "vi.caption": string; "en.caption": string; credit: string };
const EMPTY: Fields = { "vi.alt": "", "en.alt": "", "vi.caption": "", "en.caption": "", credit: "" };

export function MediaUpload({ onUploaded }: { onUploaded: (media: PickedMedia) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return setPreviewUrl(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const input = (key: keyof Fields, label: string, hint?: string, multiline = false) => {
    const id = `upload-${key}`;
    const props = {
      id,
      value: fields[key],
      onChange: (e: { target: { value: string } }) => setFields((f) => ({ ...f, [key]: e.target.value })),
      className: inputClass,
      lang: key.startsWith("en") ? "en" : key.startsWith("vi") ? "vi" : undefined,
    };
    return (
      <Field label={label} name={id} error={errors[key]} hint={hint}>
        {multiline ? <textarea rows={2} {...props} /> : <input {...props} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} />}
      </Field>
    );
  };

  async function upload() {
    if (!file) return setErrors({ form: "Choose a photo first." });
    if (!fields["vi.alt"].trim()) return setErrors({ "vi.alt": "Describe the photo in Vietnamese (for screen readers and search engines)." });
    setErrors({});
    try {
      setProgress("Resizing…");
      const made = await makeVariants(file);
      const key = makeKey(file.name, new Date(), randomHex());
      for (const [i, v] of made.variants.entries()) {
        setProgress(`Uploading ${i + 1} of ${made.variants.length}…`);
        const response = await fetch(`/admin/media/upload/${key}/${v.width}`, { method: "PUT", body: v.blob, headers: { "Content-Type": made.type } });
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new ResizeError(body?.error ?? `Upload failed (${response.status}).`);
        }
      }
      setProgress("Saving…");
      const form = new FormData();
      for (const [k, v] of Object.entries(fields)) form.set(k, v);
      form.set("key", key);
      form.set("widths", made.variants.map((v) => v.width).join(","));
      const result = await createMediaAction(form);
      if (result.errors) return setErrors(result.errors);
      setFile(null);
      setFields(EMPTY);
      onUploaded(result.media!);
    } catch (error) {
      setErrors({ form: error instanceof ResizeError ? error.message : "Upload failed. Check your connection and try again." });
    } finally {
      setProgress(null);
    }
  }

  return (
    <div className="space-y-4">
      <FormError message={errors.form} />
      <Field label="Photo" name="upload-file" hint="JPEG, PNG or WebP, at least 480 px wide. Resized in your browser; the original isn't kept.">
        <input
          id="upload-file"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="block text-sm"
        />
      </Field>
      {previewUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file
        <img src={previewUrl} alt="" className="max-h-48 rounded object-contain" />
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {input("vi.alt", "Alt text (Vietnamese)", "What the photo shows, in one sentence.")}
        {input("en.alt", "Alt text (English, optional)", "Leave empty to use the Vietnamese text.")}
        {input("vi.caption", "Caption (Vietnamese, optional)", undefined, true)}
        {input("en.caption", "Caption (English, optional)", undefined, true)}
        {input("credit", "Photographer (optional)")}
      </div>
      <button type="button" className={buttonClass} onClick={upload} disabled={progress !== null}>
        {progress ?? "Upload"}
      </button>
    </div>
  );
}

/** The library page's upload panel: opens the new photo's page when done. */
export function MediaUploadPanel() {
  const router = useRouter();
  return <MediaUpload onUploaded={(m) => router.push(`/admin/media/${m.id}`)} />;
}

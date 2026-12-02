"use client";

// Login, category, tag and author forms, and the delete button. Each posts to a Server
// Action through useActionState so errors come back with the entered values kept.
import { useActionState } from "react";
import type { FormState, PickedMedia } from "@/app/admin/actions";
import type { Option } from "@/lib/admin/queries";
import { LOCALES, type Locale } from "@/lib/locales";
import { MediaField, MediaLibraryProvider } from "./MediaPicker";
import { buttonClass, dangerButtonClass, Field, FormError, inputClass } from "./ui";

type Action = (state: FormState, form: FormData) => Promise<FormState>;
const LANGUAGE: Record<Locale, string> = { vi: "Vietnamese", en: "English" };

export function LoginForm({ action }: { action: Action }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-4">
      <FormError message={state?.errors?.form} />
      <Field label="Username" name="username">
        <input id="username" name="username" autoComplete="username" required className={inputClass} />
      </Field>
      <Field label="Password" name="password">
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      <button type="submit" className={`${buttonClass} w-full justify-center`} disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function DeleteButton({ action, id, label }: { action: Action; id: number; label: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="id" value={id} />
      <FormError message={state?.errors?.form} />
      <button type="submit" className={dangerButtonClass} disabled={pending}>
        {pending ? "Deleting…" : label}
      </button>
    </form>
  );
}

type Named = Partial<Record<Locale, { name: string; slug: string; description?: string | null }>>;

function NamedFields({ initial, errors, withDescription, slugNote }: { initial: Named; errors: Record<string, string>; withDescription: boolean; slugNote?: string }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {LOCALES.map((l) => (
        <fieldset key={l} className="space-y-3 rounded border border-rule p-4" lang={l}>
          <legend className="px-1 text-sm font-semibold">{LANGUAGE[l]}</legend>
          <Field label="Name" name={`${l}.name`} error={errors[`${l}.name`]}>
            <input id={`${l}.name`} name={`${l}.name`} defaultValue={initial[l]?.name ?? ""} className={inputClass} />
          </Field>
          <Field label="Slug" name={`${l}.slug`} error={errors[`${l}.slug`]} hint={slugNote ?? "Leave empty to make one from the name."}>
            <input id={`${l}.slug`} name={`${l}.slug`} defaultValue={initial[l]?.slug ?? ""} className={`${inputClass} font-mono`} />
          </Field>
          {withDescription && (
            <Field label="Description (optional)" name={`${l}.description`} error={errors[`${l}.description`]}>
              <textarea id={`${l}.description`} name={`${l}.description`} defaultValue={initial[l]?.description ?? ""} rows={2} className={inputClass} />
            </Field>
          )}
        </fieldset>
      ))}
    </div>
  );
}

export function CategoryForm({
  action,
  category,
  parents,
}: {
  action: Action;
  category: { id: number | null; parentId: number | null; position: number; translations: Named };
  parents: Option[];
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.errors ?? {};
  return (
    <form action={formAction} className="space-y-6">
      {category.id && <input type="hidden" name="id" value={category.id} />}
      <FormError message={errors.form} />
      <div className="grid gap-6 md:grid-cols-2">
        <Field label="Parent category" name="parentId" error={errors.parentId} hint="Only two levels: a subcategory's parent must be top-level.">
          <select id="parentId" name="parentId" defaultValue={category.parentId ?? ""} className={inputClass}>
            <option value="">None (top level)</option>
            {parents.filter((p) => p.id !== category.id).map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Menu position" name="position" error={errors.position} hint="Lower numbers come first.">
          <input id="position" name="position" type="number" min={0} max={1000} defaultValue={category.position} className={inputClass} />
        </Field>
      </div>
      <NamedFields
        initial={category.translations}
        errors={errors}
        withDescription
        slugNote={category.id ? "Changing a slug breaks the old category URL (no redirect)." : undefined}
      />
      <button type="submit" className={buttonClass} disabled={pending}>
        {pending ? "Saving…" : "Save category"}
      </button>
    </form>
  );
}

export function TagForm({ action, tag }: { action: Action; tag: { id: number | null; translations: Named } }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.errors ?? {};
  return (
    <form action={formAction} className="space-y-6">
      {tag.id && <input type="hidden" name="id" value={tag.id} />}
      <FormError message={errors.form} />
      <NamedFields initial={tag.translations} errors={errors} withDescription={false} slugNote={tag.id ? "Changing a slug breaks the old tag URL (no redirect)." : undefined} />
      <button type="submit" className={buttonClass} disabled={pending}>
        {pending ? "Saving…" : "Save tag"}
      </button>
    </form>
  );
}

export function AuthorForm({
  action,
  author,
  media,
}: {
  action: Action;
  author: { id: number | null; name: string; slug: string; avatarMediaId: number | null; bios: Partial<Record<Locale, string | null>> };
  media: PickedMedia[];
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.errors ?? {};
  return (
    <MediaLibraryProvider initial={media}>
    <form action={formAction} className="space-y-6">
      {author.id && <input type="hidden" name="id" value={author.id} />}
      <FormError message={errors.form} />
      <div className="grid gap-6 md:grid-cols-3">
        <Field label="Name" name="name" error={errors.name}>
          <input id="name" name="name" defaultValue={author.name} className={inputClass} />
        </Field>
        <Field label="Slug" name="slug" error={errors.slug} hint="Leave empty to make one from the name.">
          <input id="slug" name="slug" defaultValue={author.slug} className={`${inputClass} font-mono`} />
        </Field>
        <MediaField name="avatarMediaId" label="Photo" initialId={author.avatarMediaId} />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {LOCALES.map((l) => (
          <Field key={l} label={`Bio (${LANGUAGE[l]})`} name={`${l}.bio`} error={errors[`${l}.bio`]}>
            <textarea id={`${l}.bio`} name={`${l}.bio`} defaultValue={author.bios[l] ?? ""} rows={4} className={inputClass} lang={l} />
          </Field>
        ))}
      </div>
      <button type="submit" className={buttonClass} disabled={pending}>
        {pending ? "Saving…" : "Save author"}
      </button>
    </form>
    </MediaLibraryProvider>
  );
}

/** Alt text, captions and credit of a photo (media-library edit page). */
export function MediaForm({
  action,
  media,
}: {
  action: Action;
  media: { id: number; credit: string | null; translations: Partial<Record<Locale, { alt: string; caption: string | null }>> };
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.errors ?? {};
  return (
    <form action={formAction} className="space-y-6">
      <input type="hidden" name="id" value={media.id} />
      <FormError message={errors.form} />
      {state?.saved && (
        <p role="status" className="rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          Saved. Pages showing this photo are updated.
        </p>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        {LOCALES.map((l) => (
          <fieldset key={l} className="space-y-3 rounded border border-rule p-4" lang={l}>
            <legend className="px-1 text-sm font-semibold">{LANGUAGE[l]}</legend>
            <Field
              label={l === "vi" ? "Alt text" : "Alt text (optional)"}
              name={`${l}.alt`}
              error={errors[`${l}.alt`]}
              hint={l === "vi" ? "What the photo shows, in one sentence." : "Leave empty to use the Vietnamese text."}
            >
              <input id={`${l}.alt`} name={`${l}.alt`} defaultValue={media.translations[l]?.alt ?? ""} className={inputClass} />
            </Field>
            <Field label="Caption (optional)" name={`${l}.caption`} error={errors[`${l}.caption`]}>
              <textarea id={`${l}.caption`} name={`${l}.caption`} defaultValue={media.translations[l]?.caption ?? ""} rows={2} className={inputClass} />
            </Field>
          </fieldset>
        ))}
      </div>
      <Field label="Photographer (optional)" name="credit" error={errors.credit}>
        <input id="credit" name="credit" defaultValue={media.credit ?? ""} className={`${inputClass} max-w-md`} />
      </Field>
      <button type="submit" className={buttonClass} disabled={pending}>
        {pending ? "Saving…" : "Save photo"}
      </button>
    </form>
  );
}

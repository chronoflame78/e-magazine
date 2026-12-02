"use client";

// Article edit form: shared fields + one tab per language. Posts to saveArticleAction.
// Design: docs/features/admin/design.md (D9, D10, D16)
import Link from "next/link";
import { useActionState, useState } from "react";
import type { FormState } from "@/app/admin/actions";
import type { ArticleFormData, Option } from "@/lib/admin/queries";
import { LOCALES, type Locale } from "@/lib/locales";
import { slugify } from "@/lib/slug";
import { RichTextEditor } from "./RichTextEditor";
import { buttonClass, Field, FormError, inputClass, secondaryButtonClass } from "./ui";

type Options = { categories: Option[]; authors: Option[]; tags: Option[]; media: (Option & { url: string })[] };
type Props = {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  article: ArticleFormData;
  options: Options;
  savedJustNow?: boolean;
};

const LANGUAGE: Record<Locale, string> = { vi: "Tiếng Việt", en: "English" };

export function ArticleForm({ action, article, options, savedJustNow }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const errors = state?.errors ?? {};
  const [tab, setTab] = useState<Locale>("vi");
  const [enabled, setEnabled] = useState<Record<Locale, boolean>>(() =>
    Object.fromEntries(LOCALES.map((l) => [l, Boolean(article.translations[l]) || (!article.id && l === "vi")])) as Record<Locale, boolean>,
  );
  const [authorIds, setAuthorIds] = useState<number[]>(article.authorIds);
  const [heroId, setHeroId] = useState<number | null>(article.heroMediaId);
  const hero = options.media.find((m) => m.id === heroId);
  const tabHasError = (l: Locale) => Object.keys(errors).some((k) => k.startsWith(`${l}.`));

  return (
    <form action={formAction} className="space-y-8" noValidate>
      {article.id && <input type="hidden" name="id" value={article.id} />}
      <FormError message={errors.form} />
      {(state?.saved || (savedJustNow && !state)) && (
        <p role="status" className="rounded border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          Saved. Published changes are live on the site.
        </p>
      )}

      {/* Shared across languages */}
      <section className="grid gap-6 rounded border border-rule bg-white/60 p-5 md:grid-cols-2">
        <Field label="Category" name="categoryId" error={errors.categoryId}>
          <select id="categoryId" name="categoryId" defaultValue={article.categoryId ?? ""} className={inputClass} required>
            <option value="" disabled>
              Choose…
            </option>
            {options.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Hero image" name="heroMediaId" error={errors.heroMediaId} hint="Uploading new images comes with the media library.">
          <select id="heroMediaId" name="heroMediaId" value={heroId ?? ""} onChange={(e) => setHeroId(Number(e.target.value) || null)} className={inputClass}>
            <option value="">None</option>
            {options.media.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          {hero && (
            // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
            <img src={hero.url} alt="" className="mt-2 h-24 rounded object-cover" />
          )}
        </Field>

        <Field label="Authors (in byline order)" name="authors">
          <ol className="space-y-1">
            {authorIds.map((id, index) => (
              <li key={id} className="flex items-center gap-2 text-sm">
                <input type="hidden" name="authorIds" value={id} />
                <span className="flex-1">{options.authors.find((a) => a.id === id)?.label ?? `#${id}`}</span>
                <button type="button" className={secondaryButtonClass} disabled={index === 0} aria-label="Move up"
                  onClick={() => setAuthorIds((ids) => ids.map((x, i) => (i === index - 1 ? id : i === index ? ids[index - 1] : x)))}>↑</button>
                <button type="button" className={secondaryButtonClass} aria-label="Remove"
                  onClick={() => setAuthorIds((ids) => ids.filter((x) => x !== id))}>✕</button>
              </li>
            ))}
          </ol>
          <select
            id="authors"
            aria-label="Add an author"
            value=""
            onChange={(e) => {
              const id = Number(e.target.value);
              if (id) setAuthorIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
            }}
            className={`${inputClass} mt-2`}
          >
            <option value="">Add an author…</option>
            {options.authors.filter((a) => !authorIds.includes(a.id)).map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </Field>

        <fieldset className="space-y-1">
          <legend className="text-sm font-medium text-ink">Tags</legend>
          <div className="flex max-h-40 flex-wrap gap-x-4 gap-y-1 overflow-y-auto">
            {options.tags.map((t) => (
              <label key={t.id} className="flex items-center gap-1.5 text-sm">
                <input type="checkbox" name="tagIds" value={t.id} defaultChecked={article.tagIds.includes(t.id)} />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      {/* One tab per language */}
      <div>
        <div role="tablist" aria-label="Language" className="flex gap-1 border-b border-rule">
          {LOCALES.map((l) => (
            <button
              key={l}
              type="button"
              role="tab"
              id={`tab-${l}`}
              aria-selected={tab === l}
              aria-controls={`panel-${l}`}
              onClick={() => setTab(l)}
              className={`-mb-px rounded-t border px-4 py-2 text-sm ${tab === l ? "border-rule border-b-paper bg-paper font-semibold" : "border-transparent text-muted hover:text-ink"}`}
            >
              {LANGUAGE[l]}
              {tabHasError(l) && <span className="ml-1 text-red-700">●</span>}
              {!enabled[l] && <span className="ml-1 text-xs text-muted">(none)</span>}
            </button>
          ))}
        </div>

        {LOCALES.map((l) => (
          <TranslationPanel
            key={l}
            locale={l}
            hidden={tab !== l}
            enabled={enabled[l]}
            canDisable={!article.translations[l]}
            onEnable={(on) => setEnabled((e) => ({ ...e, [l]: on }))}
            initial={article.translations[l]}
            errors={errors}
          />
        ))}
      </div>

      <div className="sticky bottom-0 flex items-center gap-3 border-t border-rule bg-paper/95 py-4 backdrop-blur">
        <button type="submit" className={buttonClass} disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
        {article.id &&
          LOCALES.filter((l) => article.translations[l]).map((l) => (
            <Link key={l} href={`/admin/articles/${article.id}/preview/${l}`} target="_blank" className={secondaryButtonClass}>
              Preview {l.toUpperCase()}
            </Link>
          ))}
      </div>
    </form>
  );
}

function TranslationPanel({
  locale,
  hidden,
  enabled,
  canDisable,
  onEnable,
  initial,
  errors,
}: {
  locale: Locale;
  hidden: boolean;
  enabled: boolean;
  canDisable: boolean;
  onEnable: (on: boolean) => void;
  initial: ArticleFormData["translations"][Locale];
  errors: Record<string, string>;
}) {
  const k = (field: string) => `${locale}.${field}`;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initial?.slug));
  const wasPublished = Boolean(initial?.publishedAt);

  return (
    <div role="tabpanel" id={`panel-${locale}`} aria-labelledby={`tab-${locale}`} hidden={hidden} className="space-y-5 pt-6">
      {enabled && <input type="hidden" name={k("enabled")} value="on" />}
      {canDisable && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={enabled} onChange={(e) => onEnable(e.target.checked)} />
          This article has a {locale === "vi" ? "Vietnamese" : "English"} version
        </label>
      )}
      {!canDisable && <p className="text-xs text-muted">Existing translations can be archived but not removed.</p>}

      {enabled && (
        <>
          <div className="grid gap-5 md:grid-cols-[1fr_12rem]">
            <Field label="Title" name={k("title")} error={errors[k("title")]}>
              <input
                id={k("title")}
                name={k("title")}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugEdited) setSlug(slugify(e.target.value));
                }}
                className={`${inputClass} font-serif text-lg`}
                lang={locale}
              />
            </Field>
            <Field label="Status" name={k("status")} error={errors[k("status")]}>
              <select id={k("status")} name={k("status")} defaultValue={initial?.status ?? "draft"} className={inputClass}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </Field>
          </div>

          <Field
            label="Slug (URL)"
            name={k("slug")}
            error={errors[k("slug")]}
            hint={
              <>
                /{locale}/{slug || "…"}
                {wasPublished && " · Changing it keeps the old URL working as a redirect."}
              </>
            }
          >
            <input
              id={k("slug")}
              name={k("slug")}
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugEdited(true);
              }}
              className={`${inputClass} font-mono`}
            />
          </Field>

          <Field label="Excerpt" name={k("excerpt")} error={errors[k("excerpt")]} hint="One or two sentences shown under the title and on lists.">
            <textarea id={k("excerpt")} name={k("excerpt")} defaultValue={initial?.excerpt ?? ""} rows={2} className={inputClass} lang={locale} />
          </Field>

          <Field label="Body" name={k("body")} error={errors[k("body")]}>
            <RichTextEditor name={k("body")} initial={initial?.bodyJson} label={`Body (${locale})`} />
          </Field>

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Credits" name={k("credits")} error={errors[k("credits")]} hint='e.g. "Text: …; Photos: …"'>
              <input id={k("credits")} name={k("credits")} defaultValue={initial?.credits ?? ""} className={inputClass} lang={locale} />
            </Field>
            <Field label="SEO title (optional)" name={k("seoTitle")} error={errors[k("seoTitle")]}>
              <input id={k("seoTitle")} name={k("seoTitle")} defaultValue={initial?.seoTitle ?? ""} className={inputClass} lang={locale} />
            </Field>
          </div>
          <Field label="SEO description (optional)" name={k("seoDescription")} error={errors[k("seoDescription")]}>
            <textarea id={k("seoDescription")} name={k("seoDescription")} defaultValue={initial?.seoDescription ?? ""} rows={2} className={inputClass} lang={locale} />
          </Field>
        </>
      )}
    </div>
  );
}

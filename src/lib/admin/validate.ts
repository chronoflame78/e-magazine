// Form parsing and validation for the admin. Plain functions, no schema library (D8).
// Design: docs/features/admin/design.md
import { LOCALES, type Locale } from "@/lib/locales";
import { RichTextError, renderRichText } from "@/lib/richtext/render";
import { isReservedSlug, isValidSlug, slugify } from "@/lib/slug";

export type FieldErrors = Record<string, string>;
export type Validated<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors };

export const STATUSES = ["draft", "published", "archived"] as const;
export type Status = (typeof STATUSES)[number];

export const MAX_BODY_CHARS = 500_000;

const text = (form: FormData, name: string) => {
  const v = form.get(name);
  return typeof v === "string" ? v.trim() : "";
};
const optional = (form: FormData, name: string) => text(form, name) || null;
const id = (form: FormData, name: string) => {
  const n = Number(text(form, name));
  return Number.isInteger(n) && n > 0 ? n : null;
};
const ids = (form: FormData, name: string) =>
  form
    .getAll(name)
    .map((v) => Number(v))
    .filter((n, i, all) => Number.isInteger(n) && n > 0 && all.indexOf(n) === i);

/** Slug from the field, or from the title when left empty. Adds an error when unusable. */
function slugField(raw: string, fallback: string, key: string, errors: FieldErrors): string {
  const slug = raw ? raw.toLowerCase() : slugify(fallback);
  if (!slug) errors[key] = "Enter a slug (letters a–z, digits and hyphens).";
  else if (!isValidSlug(slug)) errors[key] = "Use only lowercase letters a–z, digits and single hyphens.";
  else if (slug.length > 200) errors[key] = "Keep the slug under 200 characters.";
  return slug;
}

function maxLength(value: string | null, max: number, key: string, errors: FieldErrors) {
  if (value && value.length > max) errors[key] = `Keep this under ${max} characters.`;
}

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

export type TranslationInput = {
  title: string;
  slug: string;
  excerpt: string | null;
  bodyJson: unknown;
  bodyHtml: string;
  credits: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  status: Status;
};

export type ArticleInput = {
  id: number | null;
  categoryId: number;
  heroMediaId: number | null;
  /** "Featured" checkbox (reading-pages R15). */
  featured?: boolean;
  authorIds: number[];
  tagIds: number[];
  translations: Partial<Record<Locale, TranslationInput>>;
};

/**
 * Fields: id, categoryId, heroMediaId, authorIds (in byline order), tagIds, and per
 * language "<locale>.enabled", ".title", ".slug", ".excerpt", ".body" (Tiptap JSON),
 * ".credits", ".seoTitle", ".seoDescription", ".status".
 */
export function parseArticleForm(form: FormData): Validated<ArticleInput> {
  const errors: FieldErrors = {};
  const categoryId = id(form, "categoryId");
  if (!categoryId) errors.categoryId = "Choose a category.";

  const translations: ArticleInput["translations"] = {};
  for (const locale of LOCALES) {
    if (text(form, `${locale}.enabled`) !== "on") continue;
    const k = (field: string) => `${locale}.${field}`;
    const title = text(form, k("title"));
    if (!title) errors[k("title")] = "Enter a title.";
    maxLength(title, 300, k("title"), errors);

    const slug = slugField(text(form, k("slug")), title, k("slug"), errors);
    if (slug && isReservedSlug(slug)) errors[k("slug")] = `"${slug}" is used by the site's own pages. Choose another slug.`;

    const status = text(form, k("status")) as Status;
    if (!STATUSES.includes(status)) errors[k("status")] = "Choose a status.";

    const rawBody = text(form, k("body")) || '{"type":"doc","content":[]}';
    let bodyJson: unknown = null;
    let bodyHtml = "";
    if (rawBody.length > MAX_BODY_CHARS) errors[k("body")] = "The article is too long to save.";
    else {
      try {
        bodyJson = JSON.parse(rawBody);
        bodyHtml = renderRichText(bodyJson);
      } catch (error) {
        errors[k("body")] = error instanceof RichTextError ? error.message : "The article body could not be read.";
      }
    }

    const excerpt = optional(form, k("excerpt"));
    const seoTitle = optional(form, k("seoTitle"));
    const seoDescription = optional(form, k("seoDescription"));
    const credits = optional(form, k("credits"));
    maxLength(excerpt, 1000, k("excerpt"), errors);
    maxLength(seoTitle, 200, k("seoTitle"), errors);
    maxLength(seoDescription, 500, k("seoDescription"), errors);
    maxLength(credits, 500, k("credits"), errors);

    translations[locale] = { title, slug, excerpt, bodyJson, bodyHtml, credits, seoTitle, seoDescription, status };
  }

  if (Object.keys(translations).length === 0) errors.form = "Add at least one language.";

  const heroMediaId = id(form, "heroMediaId");
  if (!heroMediaId && Object.values(translations).some((t) => t?.status === "published")) {
    errors.heroMediaId = "Choose a hero image before publishing.";
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: { id: id(form, "id"), categoryId: categoryId!, heroMediaId, featured: text(form, "featured") === "on", authorIds: ids(form, "authorIds"), tagIds: ids(form, "tagIds"), translations },
  };
}

// ---------------------------------------------------------------------------
// Categories, authors, tags
// ---------------------------------------------------------------------------

export type NamedTranslation = { name: string; slug: string; description: string | null };

export type CategoryInput = { id: number | null; parentId: number | null; position: number; translations: Record<Locale, NamedTranslation> };
export type TagInput = { id: number | null; translations: Record<Locale, Omit<NamedTranslation, "description">> };
export type AuthorInput = { id: number | null; name: string; slug: string; avatarMediaId: number | null; bios: Record<Locale, string | null> };

function namedTranslations(form: FormData, errors: FieldErrors, withDescription: boolean) {
  const out = {} as Record<Locale, NamedTranslation>;
  for (const locale of LOCALES) {
    const name = text(form, `${locale}.name`);
    if (!name) errors[`${locale}.name`] = "Enter a name.";
    maxLength(name, 120, `${locale}.name`, errors);
    const slug = slugField(text(form, `${locale}.slug`), name, `${locale}.slug`, errors);
    const description = withDescription ? optional(form, `${locale}.description`) : null;
    maxLength(description, 1000, `${locale}.description`, errors);
    out[locale] = { name, slug, description };
  }
  return out;
}

export function parseCategoryForm(form: FormData): Validated<CategoryInput> {
  const errors: FieldErrors = {};
  const translations = namedTranslations(form, errors, true);
  const position = Number(text(form, "position") || "0");
  if (!Number.isInteger(position) || position < 0 || position > 1000) errors.position = "Use a whole number from 0 to 1000.";
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { id: id(form, "id"), parentId: id(form, "parentId"), position, translations } };
}

export function parseTagForm(form: FormData): Validated<TagInput> {
  const errors: FieldErrors = {};
  const named = namedTranslations(form, errors, false);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  const translations = Object.fromEntries(LOCALES.map((l) => [l, { name: named[l].name, slug: named[l].slug }])) as TagInput["translations"];
  return { ok: true, value: { id: id(form, "id"), translations } };
}

export function parseAuthorForm(form: FormData): Validated<AuthorInput> {
  const errors: FieldErrors = {};
  const name = text(form, "name");
  if (!name) errors.name = "Enter a name.";
  maxLength(name, 120, "name", errors);
  const slug = slugField(text(form, "slug"), name, "slug", errors);
  const bios = {} as Record<Locale, string | null>;
  for (const locale of LOCALES) {
    bios[locale] = optional(form, `${locale}.bio`);
    maxLength(bios[locale], 2000, `${locale}.bio`, errors);
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { id: id(form, "id"), name, slug, avatarMediaId: id(form, "avatarMediaId"), bios } };
}

// ---------------------------------------------------------------------------
// Media (docs/features/media-library/design.md)
// ---------------------------------------------------------------------------

export type MediaInput = {
  credit: string | null;
  /** Vietnamese is required (Q2); English is optional and falls back to Vietnamese. */
  translations: Partial<Record<Locale, { alt: string; caption: string | null }>>;
};

/** Fields: "credit", and per language "<locale>.alt", "<locale>.caption". */
export function parseMediaForm(form: FormData): Validated<MediaInput> {
  const errors: FieldErrors = {};
  const translations: MediaInput["translations"] = {};
  for (const locale of LOCALES) {
    const alt = text(form, `${locale}.alt`);
    const caption = optional(form, `${locale}.caption`);
    maxLength(alt, 300, `${locale}.alt`, errors);
    maxLength(caption, 500, `${locale}.caption`, errors);
    if (alt) translations[locale] = { alt, caption };
    else if (locale === "vi") errors["vi.alt"] = "Describe the photo in Vietnamese (for screen readers and search engines).";
    else if (caption) errors[`${locale}.alt`] = "Add English alt text to add an English caption.";
  }
  const credit = optional(form, "credit");
  maxLength(credit, 200, "credit", errors);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { credit, translations } };
}

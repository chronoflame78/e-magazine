"use server";

// Admin Server Actions. Every action except login calls requireAdminAction() FIRST:
// Server Actions can be POSTed directly, without rendering any admin page (D4).
// Design: docs/features/admin/design.md
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { getDb } from "@/db/client";
import { saveArticle, type Invalidation } from "@/lib/admin/articles";
import { createMedia, deleteMedia, updateMedia, type MediaBucket } from "@/lib/admin/media";
import { deleteAuthor, deleteCategory, deleteTag, saveAuthor, saveCategory, saveTag, type TaxonomyResult } from "@/lib/admin/taxonomy";
import { parseArticleForm, parseAuthorForm, parseCategoryForm, parseMediaForm, parseTagForm, type FieldErrors } from "@/lib/admin/validate";
import { requireAdminAction } from "@/lib/auth/guard";
import { verifyPassword } from "@/lib/auth/password";
import { isLoginAllowed, recordLoginAttempt } from "@/lib/auth/rate-limit";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/auth/session";
import { appEnv } from "@/lib/env";
import { mediaUrl } from "@/lib/media";

export type FormState = { errors?: FieldErrors; saved?: boolean } | undefined;

/** "__Host-" cookies require exactly these on every set, including the one that clears it. */
const SESSION_COOKIE_OPTIONS = { httpOnly: true, secure: true, sameSite: "strict", path: "/" } as const;

/** Expires cached public pages right away (read-your-own-writes, D11). */
function invalidate({ tags, paths }: Invalidation) {
  for (const tag of tags) updateTag(tag);
  for (const path of paths) revalidatePath(path);
}

// ---------------------------------------------------------------------------
// Login / logout
// ---------------------------------------------------------------------------

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const env = appEnv();
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD_HASH || !env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
    // Fail closed: never "no password required".
    return { errors: { form: "Login is disabled: the admin account isn't configured (see README → Admin)." } };
  }
  const ip = (await headers()).get("cf-connecting-ip") ?? "local";
  const db = await getDb();
  if (!(await isLoginAllowed(db, ip))) {
    return { errors: { form: "Too many attempts. Try again in 15 minutes." } };
  }

  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");
  // Always run the password check, so a wrong username takes as long as a wrong password.
  const passwordOk = await verifyPassword(password, env.ADMIN_PASSWORD_HASH);
  const succeeded = passwordOk && username === env.ADMIN_USERNAME;
  await recordLoginAttempt(db, ip, succeeded);
  if (!succeeded) return { errors: { form: "Wrong username or password." } };

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(username, env.SESSION_SECRET), {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect("/admin");
}

export async function logout(): Promise<void> {
  // Overwrite with an expired cookie carrying the same attributes. cookies().delete()
  // omits Secure/Path, and browsers ignore any change to a "__Host-" cookie without
  // them, so the session would silently survive "Sign out" (caught by e2e).
  (await cookies()).set(SESSION_COOKIE, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------

export async function saveArticleAction(_: FormState, form: FormData): Promise<FormState> {
  const session = await requireAdminAction();
  const parsed = parseArticleForm(form);
  if (!parsed.ok) return { errors: parsed.errors };
  const result = await saveArticle(await getDb(), parsed.value, session.username);
  if (!result.ok) return { errors: result.errors };
  invalidate(result.invalidate);
  if (!parsed.value.id) redirect(`/admin/articles/${result.id}?saved=1`);
  return { saved: true };
}

// ---------------------------------------------------------------------------
// Categories, authors, tags
// ---------------------------------------------------------------------------

async function finish(result: TaxonomyResult, listPath: string): Promise<FormState> {
  if (!result.ok) return { errors: result.errors };
  invalidate(result.invalidate);
  redirect(listPath);
}

export async function saveCategoryAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdminAction();
  const parsed = parseCategoryForm(form);
  if (!parsed.ok) return { errors: parsed.errors };
  return finish(await saveCategory(await getDb(), parsed.value), "/admin/categories");
}

export async function deleteCategoryAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdminAction();
  return finish(await deleteCategory(await getDb(), Number(form.get("id"))), "/admin/categories");
}

export async function saveTagAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdminAction();
  const parsed = parseTagForm(form);
  if (!parsed.ok) return { errors: parsed.errors };
  return finish(await saveTag(await getDb(), parsed.value), "/admin/tags");
}

export async function deleteTagAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdminAction();
  return finish(await deleteTag(await getDb(), Number(form.get("id"))), "/admin/tags");
}

export async function saveAuthorAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdminAction();
  const parsed = parseAuthorForm(form);
  if (!parsed.ok) return { errors: parsed.errors };
  return finish(await saveAuthor(await getDb(), parsed.value), "/admin/authors");
}

export async function deleteAuthorAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdminAction();
  return finish(await deleteAuthor(await getDb(), Number(form.get("id"))), "/admin/authors");
}

// ---------------------------------------------------------------------------
// Media (docs/features/media-library/design.md)
// ---------------------------------------------------------------------------

/** A photo as the picker and the editor show it. */
export type PickedMedia = { id: number; alt: string; thumb: string; preview: string };

function mediaBucket(): MediaBucket {
  const bucket = appEnv().MEDIA_BUCKET;
  if (!bucket) throw new Error("The media bucket isn't configured (MEDIA_BUCKET).");
  return bucket satisfies MediaBucket;
}

/**
 * Saves a photo whose sizes the browser has already uploaded (D3). Called directly from
 * the upload form (not through useActionState), so it returns the new photo for the picker.
 */
export async function createMediaAction(form: FormData): Promise<{ errors?: FieldErrors; media?: PickedMedia }> {
  const session = await requireAdminAction();
  const parsed = parseMediaForm(form);
  if (!parsed.ok) return { errors: parsed.errors };
  const key = String(form.get("key") ?? "");
  const widths = String(form.get("widths") ?? "").split(",").map(Number);
  const result = await createMedia(await getDb(), mediaBucket(), { ...parsed.value, key, widths }, session.username);
  if (!result.ok) return { errors: result.errors };
  const ref = { r2Key: key, variantWidths: widths };
  return { media: { id: result.id, alt: parsed.value.translations.vi?.alt ?? "", thumb: mediaUrl(ref, 480), preview: mediaUrl(ref, 960) } };
}

export async function saveMediaAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdminAction();
  const parsed = parseMediaForm(form);
  if (!parsed.ok) return { errors: parsed.errors };
  const result = await updateMedia(await getDb(), Number(form.get("id")), parsed.value);
  if (!result.ok) return { errors: result.errors };
  invalidate(result.invalidate);
  return { saved: true };
}

export async function deleteMediaAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdminAction();
  const result = await deleteMedia(await getDb(), mediaBucket(), Number(form.get("id")));
  if (!result.ok) return { errors: result.errors };
  invalidate(result.invalidate);
  redirect("/admin/media");
}

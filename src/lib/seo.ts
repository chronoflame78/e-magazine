// Metadata helpers. Design: docs/features/reading-pages/design.md (SEO)
import type { Metadata } from "next";
import { DEFAULT_LOCALE, type Locale } from "@/lib/locales";
import { shareImage } from "@/lib/media";
import { appEnv } from "@/lib/env";
import type { Alternates, Image } from "@/lib/queries";

/** Absolute site origin, from SITE_URL (read at request time on Workers). */
export function siteUrl(): string {
  return (appEnv().SITE_URL ?? "http://localhost:8787").replace(/\/+$/, "");
}

export function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : `${siteUrl()}${path}`;
}

const OG_LOCALES: Record<Locale, string> = { vi: "vi_VN", en: "en_US" };

/**
 * Canonical URL, hreflang alternates (only languages where the page exists, plus
 * x-default → Vietnamese when available), Open Graph and Twitter card.
 */
export function pageMetadata(options: {
  locale: Locale;
  path: string;
  title: string;
  description?: string | null;
  alternates?: Alternates;
  image?: Image | null;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  const { locale, path, title, description, image, type = "website" } = options;
  const alternates = options.alternates ?? { [locale]: path };
  const languages: Record<string, string> = {};
  for (const [lang, href] of Object.entries(alternates)) if (href) languages[lang] = absoluteUrl(href);
  const xDefault = alternates[DEFAULT_LOCALE] ?? alternates[locale];
  if (xDefault) languages["x-default"] = absoluteUrl(xDefault);

  const share = image ? shareImage(image) : null;
  const images = image && share ? [{ url: absoluteUrl(share.url), width: share.width, height: share.height, alt: image.alt }] : undefined;

  return {
    title,
    description: description ?? undefined,
    alternates: { canonical: absoluteUrl(path), languages },
    openGraph: {
      type,
      title,
      description: description ?? undefined,
      url: absoluteUrl(path),
      locale: OG_LOCALES[locale],
      images,
      ...(type === "article" ? { publishedTime: options.publishedTime, modifiedTime: options.modifiedTime } : {}),
    },
    twitter: { card: images ? "summary_large_image" : "summary", title, description: description ?? undefined },
  };
}

/** Serializes JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\u003c") };
}

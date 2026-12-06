import { describe, expect, it } from "vitest";
import en from "@/messages/en.json";
import vi from "@/messages/vi.json";
import { format, formatDate, pickLocale } from "./i18n";
import { isReservedSlug, slugify } from "./slug";

describe("pickLocale", () => {
  it("prefers the saved cookie", () => {
    expect(pickLocale("en", "vi-VN,vi;q=0.9")).toBe("en");
  });
  it("ignores an invalid cookie", () => {
    expect(pickLocale("fr", "en-US")).toBe("en");
  });
  it.each([
    ["en-US,en;q=0.9", "en"],
    ["vi-VN,vi;q=0.9,en;q=0.8", "vi"],
    ["fr-FR,fr;q=0.9,en;q=0.5", "en"],
    ["fr;q=0.9,en;q=0.2,vi;q=0.5", "vi"],
    ["EN-gb", "en"],
    ["en;q=0, vi;q=0.1", "vi"],
    ["fr", "vi"],
    ["", "vi"],
    [";;;,,,", "vi"],
  ])("Accept-Language %j → %s", (header, expected) => {
    expect(pickLocale(undefined, header)).toBe(expected);
  });
  it("defaults to Vietnamese with no information", () => {
    expect(pickLocale(undefined, null)).toBe("vi");
  });
});

describe("messages", () => {
  const keys = (o: object, prefix = ""): string[] =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

  it("vi.json and en.json have identical keys", () => {
    expect(keys(en).sort()).toEqual(keys(vi).sort());
  });
  it("has no empty strings", () => {
    for (const file of [vi, en]) for (const k of keys(file)) expect(k.split(".").reduce((o: never, p) => o[p], file as never)).not.toBe("");
  });
});

describe("format", () => {
  it("fills placeholders and leaves unknown ones", () => {
    expect(format("Trang {page} / {total}", { page: 2, total: 5 })).toBe("Trang 2 / 5");
    expect(format("Hi {name} {other}", { name: "An" })).toBe("Hi An {other}");
  });
});

describe("formatDate", () => {
  it("formats in each language, in Vietnam's time zone", () => {
    // 17:30 UTC on 30 Nov is already 1 Dec in Vietnam (UTC+7)
    expect(formatDate("2026-11-30T17:30:00Z", "en")).toBe("1 December 2026");
    expect(formatDate("2026-11-30T17:30:00Z", "vi")).toMatch(/^1 tháng 12,? 2026$/);
  });
});

describe("reserved slugs", () => {
  it("covers every route word next to article slugs", () => {
    for (const word of ["about", "category", "author", "tag", "page", "api", "admin"]) expect(isReservedSlug(word)).toBe(true);
  });
  it("doesn't reject ordinary slugs", () => {
    expect(isReservedSlug(slugify("Hội An về đêm"))).toBe(false);
    expect(isReservedSlug("categories")).toBe(false);
  });
});

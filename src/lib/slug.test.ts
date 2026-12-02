import { describe, expect, it } from "vitest";
import { isValidSlug, slugify } from "./slug";

describe("slugify", () => {
  it.each([
    ["Phở bò Nam Định", "pho-bo-nam-dinh"],
    ["ĐÀ LẠT", "da-lat"],
    ["Hội An về đêm", "hoi-an-ve-dem"],
    ["Đường phố Sài Gòn", "duong-pho-sai-gon"],
    ["Nguyễn Thị Thuỷ / Thủy", "nguyen-thi-thuy-thuy"],
    ["Hello, World!", "hello-world"],
    ["  spaced   out  ", "spaced-out"],
    ["a -- b __ c", "a-b-c"],
    ["Top 10 món ăn 2026", "top-10-mon-an-2026"],
  ])("%s → %s", (input, expected) => {
    expect(slugify(input)).toBe(expected);
  });

  it("returns an empty string when nothing usable is left", () => {
    expect(slugify("!!! ??? ...")).toBe("");
    expect(slugify("")).toBe("");
  });

  it("always produces a valid slug when non-empty", () => {
    for (const input of ["Phở bò", "Ẩm thực đường phố", "Café — Trứng", "Huế 1945"]) {
      expect(isValidSlug(slugify(input))).toBe(true);
    }
  });
});

describe("isValidSlug", () => {
  it.each(["a", "pho-bo", "top-10", "2026"])("accepts %s", (slug) => {
    expect(isValidSlug(slug)).toBe(true);
  });

  it.each(["", "Hà-Nội", "Pho", "a--b", "-a", "a-", "a b", "a_b"])("rejects %j", (slug) => {
    expect(isValidSlug(slug)).toBe(false);
  });
});

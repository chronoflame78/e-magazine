// Media helpers and the upload route's image check (media-library D1, D2, D4, D5).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { sniffImage } from "./image-sniff";
import { mediaSrcSet, mediaUrl, shareImage } from "./media";
import { isValidKey, makeKey, mediaObjectKeys, mediaPath, variantWidthsFor } from "./media-shared";

const fixture = (name: string) => new Uint8Array(readFileSync(new URL(`./__fixtures__/${name}`, import.meta.url)));

/** Rebuilds a VP8X file as a "simple" WebP holding only its VP8 / VP8L chunk. */
function simpleWebp(bytes: Uint8Array, chunk: "VP8 " | "VP8L"): Uint8Array {
  let i = 12;
  while (i + 8 <= bytes.length) {
    const name = String.fromCharCode(...bytes.subarray(i, i + 4));
    const size = bytes[i + 4] | (bytes[i + 5] << 8) | (bytes[i + 6] << 16) | (bytes[i + 7] << 24);
    const total = 8 + size + (size % 2);
    if (name === chunk) {
      const body = bytes.subarray(i, i + total);
      const out = new Uint8Array(12 + body.length);
      out.set([0x52, 0x49, 0x46, 0x46]);
      new DataView(out.buffer).setUint32(4, 4 + body.length, true);
      out.set([0x57, 0x45, 0x42, 0x50], 8);
      out.set(body, 12);
      return out;
    }
    i += total;
  }
  throw new Error(`no ${chunk} chunk`);
}

describe("sniffImage", () => {
  it("reads format and size of real browser-made files", () => {
    expect(sniffImage(fixture("lossy.webp"))).toEqual({ type: "image/webp", width: 37, height: 23 });
    expect(sniffImage(fixture("lossless.webp"))).toEqual({ type: "image/webp", width: 41, height: 19 });
    expect(sniffImage(fixture("alpha.webp"))).toEqual({ type: "image/webp", width: 29, height: 31 });
    expect(sniffImage(fixture("photo.jpg"))).toEqual({ type: "image/jpeg", width: 37, height: 23 });
    expect(sniffImage(fixture("graphic.png"))).toEqual({ type: "image/png", width: 37, height: 23 });
  });

  it("reads simple (VP8 and VP8L) WebP files", () => {
    expect(sniffImage(simpleWebp(fixture("lossy.webp"), "VP8 "))).toEqual({ type: "image/webp", width: 37, height: 23 });
    expect(sniffImage(simpleWebp(fixture("lossless.webp"), "VP8L"))).toEqual({ type: "image/webp", width: 41, height: 19 });
  });

  it("refuses truncated files", () => {
    for (const name of ["lossy.webp", "photo.jpg", "graphic.png"]) {
      const bytes = fixture(name);
      expect(sniffImage(bytes.subarray(0, bytes.length - 10)), name).toBeNull();
    }
  });

  it("refuses things that are not images", () => {
    const text = (s: string) => new TextEncoder().encode(s);
    expect(sniffImage(text('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'))).toBeNull();
    expect(sniffImage(text("<!doctype html><html><body>hi</body></html>"))).toBeNull();
    expect(sniffImage(new Uint8Array(0))).toBeNull();
    // A JPEG header glued to HTML: no frame header, no end marker
    expect(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...text("<html>".repeat(10))]))).toBeNull();
  });
});

describe("media keys and sizes", () => {
  it("stores standard sizes narrower than the photo, plus its own width up to 2400", () => {
    expect(variantWidthsFor(4032)).toEqual([480, 960, 1600, 2400]);
    expect(variantWidthsFor(2400)).toEqual([480, 960, 1600, 2400]);
    expect(variantWidthsFor(1800)).toEqual([480, 960, 1600, 1800]);
    expect(variantWidthsFor(960)).toEqual([480, 960]);
    expect(variantWidthsFor(480)).toEqual([480]);
  });

  it("makes keys from file names that pass the server's pattern", () => {
    const key = makeKey("Đèn lồng Hội An (1).JPG", new Date("2026-12-02T10:00:00Z"), "3f9a01c2");
    expect(key).toBe("2026/12/den-long-hoi-an-1-3f9a01c2");
    expect(isValidKey(key)).toBe(true);
    expect(isValidKey(makeKey("!!!.png", new Date("2026-01-31T00:00:00Z"), "00000000"))).toBe(true);
  });

  it("refuses keys outside the upload pattern", () => {
    for (const key of ["seed/pho-bo.svg", "2026/12/x-3f9a01c2/../../etc", "2026/13/x-3f9a01c2", "2026/12/x-3F9A01C2", "2026/12/x", "/2026/12/x-3f9a01c2"]) {
      expect(isValidKey(key), key).toBe(false);
    }
  });

  it("picks the smallest stored size that is wide enough", () => {
    const ref = { r2Key: "2026/12/a-00000000", variantWidths: [480, 960, 1600, 1800] };
    expect(mediaPath(ref, 900)).toBe("2026/12/a-00000000/960");
    expect(mediaPath(ref, 2000)).toBe("2026/12/a-00000000/1800");
    expect(mediaPath(ref)).toBe("2026/12/a-00000000/1800");
    expect(mediaPath({ r2Key: "seed/pho-bo.svg", variantWidths: [] }, 960)).toBe("seed/pho-bo.svg");
    expect(mediaObjectKeys(ref)).toHaveLength(4);
    expect(mediaObjectKeys({ r2Key: "seed/pho-bo.svg", variantWidths: [] })).toEqual(["seed/pho-bo.svg"]);
  });

  it("builds URLs, srcset and share images", () => {
    const ref = { r2Key: "2026/12/a-00000000", variantWidths: [960, 480], width: 960, height: 640 };
    expect(mediaUrl(ref, 480)).toBe("/media/2026/12/a-00000000/480");
    expect(mediaSrcSet(ref)).toBe("/media/2026/12/a-00000000/480 480w, /media/2026/12/a-00000000/960 960w");
    expect(mediaSrcSet({ r2Key: "seed/x.svg", variantWidths: [] })).toBeUndefined();
    expect(shareImage(ref)).toEqual({ url: "/media/2026/12/a-00000000/960", width: 960, height: 640 });
    expect(shareImage({ r2Key: "2026/12/b-00000000", variantWidths: [480, 960, 1600, 2400], width: 2400, height: 1600 })).toEqual({
      url: "/media/2026/12/b-00000000/1600",
      width: 1600,
      height: 1067,
    });
  });
});

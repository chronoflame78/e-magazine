// Reads an image's real format and size from its bytes (media-library D2). Used by the
// upload route so only genuine, complete WebP / JPEG / PNG files reach R2, whatever the
// browser claims. Pure and cheap: header parsing only, no decoding.

export type SniffedImage = { type: "image/webp" | "image/jpeg" | "image/png"; width: number; height: number };

const ascii = (b: Uint8Array, at: number, text: string) => [...text].every((c, i) => b[at + i] === c.charCodeAt(0));
const u16be = (b: Uint8Array, at: number) => (b[at] << 8) | b[at + 1];
const u32be = (b: Uint8Array, at: number) => ((b[at] << 24) | (b[at + 1] << 16) | (b[at + 2] << 8) | b[at + 3]) >>> 0;
const u16le = (b: Uint8Array, at: number) => b[at] | (b[at + 1] << 8);
const u24le = (b: Uint8Array, at: number) => b[at] | (b[at + 1] << 8) | (b[at + 2] << 16);
const u32le = (b: Uint8Array, at: number) => (b[at] | (b[at + 1] << 8) | (b[at + 2] << 16) | (b[at + 3] << 24)) >>> 0;

function webp(b: Uint8Array): SniffedImage | null {
  if (b.length < 30 || !ascii(b, 0, "RIFF") || !ascii(b, 8, "WEBP")) return null;
  // The RIFF size must cover the file exactly: catches truncated uploads.
  if (u32le(b, 4) + 8 !== b.length) return null;
  let width: number;
  let height: number;
  if (ascii(b, 12, "VP8 ")) {
    if (b[23] !== 0x9d || b[24] !== 0x01 || b[25] !== 0x2a) return null;
    width = u16le(b, 26) & 0x3fff;
    height = u16le(b, 28) & 0x3fff;
  } else if (ascii(b, 12, "VP8L")) {
    if (b[20] !== 0x2f) return null;
    width = 1 + (((b[22] & 0x3f) << 8) | b[21]);
    height = 1 + (((b[24] & 0x0f) << 10) | (b[23] << 2) | ((b[22] & 0xc0) >> 6));
  } else if (ascii(b, 12, "VP8X")) {
    width = 1 + u24le(b, 24);
    height = 1 + u24le(b, 27);
  } else return null;
  return { type: "image/webp", width, height };
}

function jpeg(b: Uint8Array): SniffedImage | null {
  if (b.length < 12 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  if (b[b.length - 2] !== 0xff || b[b.length - 1] !== 0xd9) return null; // truncated
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === 0xff) {
      i += 1;
      continue;
    }
    if ((marker >= 0xd0 && marker <= 0xd9) || marker === 0x01) {
      i += 2;
      continue;
    }
    const length = u16be(b, i + 2);
    if (length < 2) return null;
    // Start-of-frame markers (not DHT C4, JPG C8, DAC CC) carry the size.
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { type: "image/jpeg", width: u16be(b, i + 7), height: u16be(b, i + 5) };
    }
    i += 2 + length;
  }
  return null;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function png(b: Uint8Array): SniffedImage | null {
  if (b.length < 45 || !PNG_SIGNATURE.every((v, i) => b[i] === v) || !ascii(b, 12, "IHDR")) return null;
  if (!ascii(b, b.length - 8, "IEND")) return null; // truncated
  return { type: "image/png", width: u32be(b, 16), height: u32be(b, 20) };
}

export function sniffImage(bytes: Uint8Array): SniffedImage | null {
  const found = webp(bytes) ?? jpeg(bytes) ?? png(bytes);
  if (!found || found.width < 1 || found.height < 1) return null;
  return found;
}

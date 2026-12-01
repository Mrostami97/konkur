import { parseImageDimensions } from "./image-dimensions";

describe("parseImageDimensions", () => {
  it("parses PNG IHDR dimensions", () => {
    const png = Buffer.alloc(24);
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(png, 0);
    png.write("IHDR", 12, "ascii");
    png.writeUInt32BE(842, 16);
    png.writeUInt32BE(319, 20);
    expect(parseImageDimensions(png)).toEqual({ width: 842, height: 319 });
  });

  it("parses GIF89a dimensions", () => {
    const gif = Buffer.alloc(10);
    gif.write("GIF89a", 0, "ascii");
    gif.writeUInt16LE(640, 6);
    gif.writeUInt16LE(480, 8);
    expect(parseImageDimensions(gif)).toEqual({ width: 640, height: 480 });
  });

  it("parses lossy WebP (VP8 ) dimensions", () => {
    const webp = Buffer.alloc(30);
    webp.write("RIFF", 0, "ascii");
    webp.write("WEBP", 8, "ascii");
    webp.write("VP8 ", 12, "ascii");
    webp[23] = 0x9d;
    webp[24] = 0x01;
    webp[25] = 0x2a;
    webp.writeUInt16LE(1200, 26);
    webp.writeUInt16LE(675, 28);
    expect(parseImageDimensions(webp)).toEqual({ width: 1200, height: 675 });
  });

  it("parses lossless WebP (VP8L) dimensions", () => {
    const webp = Buffer.alloc(25);
    webp.write("RIFF", 0, "ascii");
    webp.write("WEBP", 8, "ascii");
    webp.write("VP8L", 12, "ascii");
    webp[20] = 0x2f;
    const width = 512;
    const height = 256;
    webp.writeUInt32LE((width - 1) | ((height - 1) << 14), 21);
    expect(parseImageDimensions(webp)).toEqual({ width, height });
  });

  it("parses extended WebP (VP8X) dimensions", () => {
    const webp = Buffer.alloc(30);
    webp.write("RIFF", 0, "ascii");
    webp.write("WEBP", 8, "ascii");
    webp.write("VP8X", 12, "ascii");
    const w = 1024 - 1;
    const h = 768 - 1;
    webp[24] = w & 0xff;
    webp[25] = (w >> 8) & 0xff;
    webp[26] = (w >> 16) & 0xff;
    webp[27] = h & 0xff;
    webp[28] = (h >> 8) & 0xff;
    webp[29] = (h >> 16) & 0xff;
    expect(parseImageDimensions(webp)).toEqual({ width: 1024, height: 768 });
  });

  it("parses JPEG SOF0 dimensions after APP0 segment", () => {
    const jpeg = Buffer.from([
      0xff, 0xd8,
      0xff, 0xe0, 0x00, 0x06, 0x4a, 0x46, 0x49, 0x46,
      0xff, 0xc0, 0x00, 0x0b, 0x08, 0x02, 0x58, 0x03, 0x20, 0x03, 0x01, 0x11, 0x00,
      0xff, 0xd9,
    ]);
    expect(parseImageDimensions(jpeg)).toEqual({ width: 800, height: 600 });
  });

  it("returns null for non-image or truncated data", () => {
    expect(parseImageDimensions(Buffer.from("not an image"))).toBeNull();
    expect(parseImageDimensions(Buffer.alloc(0))).toBeNull();
  });
});

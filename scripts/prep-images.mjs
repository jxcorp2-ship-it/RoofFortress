// Builds web-sized brand images in public/ from the originals in Brand_assets/.
// Re-encoding with sharp strips EXIF/GPS metadata. Run: node scripts/prep-images.mjs
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const logo = "Brand_assets/logo.png";
const photo = "Brand_assets/before-after.jpg"; // really a 940x940 PNG
await mkdir("public", { recursive: true });

const jobs = [
  [logo, "public/logo-96.webp", (s) => s.resize(96, 96).webp({ quality: 80 })],
  [logo, "public/logo.png", (s) => s.resize(512, 512).png({ compressionLevel: 9, palette: true })],
  [logo, "public/favicon-32x32.png", (s) => s.resize(32, 32).png()],
  [logo, "public/apple-touch-icon.png", (s) => s.resize(180, 180).flatten({ background: "#ffffff" }).png()],
  [logo, "public/icon-192.png", (s) => s.resize(192, 192).png()],
  [logo, "public/icon-512.png", (s) => s.resize(512, 512).png({ palette: true })],
  [photo, "public/before-after.webp", (s) => s.resize({ width: 940, withoutEnlargement: true }).webp({ quality: 75 })],
];

for (const [src, out, fn] of jobs) {
  const info = await fn(sharp(src)).toFile(out);
  console.log(`${out}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB`);
}

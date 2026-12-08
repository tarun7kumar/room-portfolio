import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT_DIR = process.cwd();
const SOURCE_PATH = path.join(ROOT_DIR, 'Untitled Design (4).png');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'images');

const WIDTHS = [1280, 1920, 2717];

async function optimizeRoom() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const existing = await fs.readdir(OUT_DIR);
  await Promise.all(
    existing
      .filter((name) => /^room-\d+\.(webp|avif)$/.test(name))
      .map((name) => fs.unlink(path.join(OUT_DIR, name)))
  );

  const sourceMeta = await sharp(SOURCE_PATH).metadata();
  console.log(
    `Source: ${path.basename(SOURCE_PATH)} (${sourceMeta.width}x${sourceMeta.height}, ${sourceMeta.format})`
  );

  for (const width of WIDTHS) {
    const resized = sharp(SOURCE_PATH).resize({
      width,
      withoutEnlargement: true,
      kernel: sharp.kernel.lanczos3,
    });

    const webpPath = path.join(OUT_DIR, `room-${width}.webp`);
    const avifPath = path.join(OUT_DIR, `room-${width}.avif`);

    await resized
      .clone()
      .webp({ quality: width === 2717 ? 88 : 86, effort: 6, smartSubsample: true })
      .toFile(webpPath);

    await resized
      .clone()
      .avif({ quality: width === 2717 ? 68 : 65, effort: 5 })
      .toFile(avifPath);

    const [webpStat, avifStat] = await Promise.all([
      fs.stat(webpPath),
      fs.stat(avifPath),
    ]);

    console.log(
      `  -> ${width}w: WebP ${(webpStat.size / 1024).toFixed(1)} KB | AVIF ${(avifStat.size / 1024).toFixed(1)} KB`
    );
  }
}

optimizeRoom().catch((err) => {
  console.error('Failed to optimize room illustration:', err);
  process.exitCode = 1;
});

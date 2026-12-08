import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { ROOM_DIMENSIONS, ROOM_HOTSPOTS } from '../src/data/roomHotspots.js';

const ROOT_DIR = process.cwd();
const SOURCE_PATH = path.join(ROOT_DIR, 'Untitled Design (4).png');
const OUT_DIR = path.join(ROOT_DIR, 'public', 'images', 'objects');

// Single source of truth for the signature burnt orange (#D95B35)
const ACCENT_HEX = '#D95B35';
const ACCENT_RGB = [217, 91, 53];

/**
 * Peels exterior light-paper pixels inside `visualPath` back to the object's
 * dark ink outline, then applies 3x3 contour-only anti-aliasing without blurring
 * the interior artwork.
 */
function refineObjectMask(
  initialInside,
  lumGrid,
  width,
  height,
  maxPeelDist,
  bridgeRadius = 1,
  peelCutoffRow = height
) {
  const total = width * height;
  const mask = new Uint8Array(initialInside);
  const dist = new Int16Array(total).fill(-1);

  const queueX = new Int32Array(total);
  const queueY = new Int32Array(total);
  let head = 0;
  let tail = 0;

  // Seed BFS from pixels right outside the guide polygon or at crop borders
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const idx = row * width + col;
      if (mask[idx] === 0) {
        dist[idx] = 0;
        queueX[tail] = col;
        queueY[tail] = row;
        tail++;
      }
    }
  }

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  // Precompute ink-barrier map so small gaps in halftone/outline edges never leak inward
  const inkBarrier = new Uint8Array(total);
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      let darkNearby = false;
      for (let dy = -bridgeRadius; dy <= bridgeRadius && !darkNearby; dy++) {
        const sy = row + dy;
        if (sy < 0 || sy >= height) continue;
        for (let dx = -bridgeRadius; dx <= bridgeRadius; dx++) {
          const sx = col + dx;
          if (sx < 0 || sx >= width) continue;
          if (lumGrid[sy * width + sx] < 0.56) {
            darkNearby = true;
            break;
          }
        }
      }
      inkBarrier[row * width + col] = darkNearby ? 1 : 0;
    }
  }

  // Ink-bounded exterior peel: stop at ink barriers or bright-white limit
  while (head < tail) {
    const cx = queueX[head];
    const cy = queueY[head];
    head++;

    const cDist = dist[cy * width + cx];
    if (cDist >= maxPeelDist) continue;

    for (let d = 0; d < 4; d++) {
      const nx = cx + dirs[d][0];
      const ny = cy + dirs[d][1];
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;

      const nIdx = ny * width + nx;
      if (dist[nIdx] !== -1) continue;

      const rowLimit = ny < peelCutoffRow ? maxPeelDist : 1;
      if (
        cDist < rowLimit &&
        mask[nIdx] === 1 &&
        inkBarrier[nIdx] === 0 &&
        lumGrid[nIdx] >= 0.78
      ) {
        mask[nIdx] = 0;
        dist[nIdx] = cDist + 1;
        queueX[tail] = nx;
        queueY[tail] = ny;
        tail++;
      }
    }
  }

  // Remove 1px light exterior teeth along the peeled contour
  const cleaned = new Uint8Array(mask);
  for (let row = 1; row < height - 1; row++) {
    for (let col = 1; col < width - 1; col++) {
      const idx = row * width + col;
      if (mask[idx] === 1 && lumGrid[idx] > 0.72) {
        const emptyNeighbors =
          (mask[idx - 1] === 0 ? 1 : 0) +
          (mask[idx + 1] === 0 ? 1 : 0) +
          (mask[idx - width] === 0 ? 1 : 0) +
          (mask[idx + width] === 0 ? 1 : 0);
        if (emptyNeighbors >= 3) cleaned[idx] = 0;
      }
    }
  }

  // Contour-only 3x3 Gaussian anti-aliasing (interior stays crisp alpha = 255)
  const alpha = new Uint8Array(total);
  const kernel = [1, 2, 1, 2, 4, 2, 1, 2, 1];

  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const idx = row * width + col;
      if (cleaned[idx] === 0) {
        alpha[idx] = 0;
        continue;
      }

      let insideNeighbors = 0;
      let weightedSum = 0;
      let kIdx = 0;

      for (let dy = -1; dy <= 1; dy++) {
        const sy = row + dy;
        for (let dx = -1; dx <= 1; dx++) {
          const sx = col + dx;
          const val =
            sx >= 0 && sy >= 0 && sx < width && sy < height
              ? cleaned[sy * width + sx]
              : 0;
          insideNeighbors += val;
          weightedSum += val * kernel[kIdx++];
        }
      }

      if (insideNeighbors === 9) {
        alpha[idx] = 255;
      } else {
        let edgeAlpha = (weightedSum / 16) * 255;
        const lum = lumGrid[idx];
        // Suppress white-paper bleed on boundary pixels outside dark ink outlines
        if (lum > 0.78) {
          edgeAlpha *= Math.max(0, 1 - (lum - 0.78) / 0.2);
        }
        alpha[idx] = Math.round(Math.min(255, Math.max(0, edgeAlpha)));
      }
    }
  }

  return alpha;
}

async function generateOverlays() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const { data: sourceRaw } = await sharp(SOURCE_PATH)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width: fullW, height: fullH } = ROOM_DIMENSIONS;

  for (const hotspot of ROOM_HOTSPOTS) {
    const { x, y, width, height } = hotspot.overlayBox;
    const total = width * height;

    const guideSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${x} ${y} ${width} ${height}"><path d="${hotspot.visualPath}" fill="#ffffff"/></svg>`;
    const guideRaw = await sharp(Buffer.from(guideSvg))
      .ensureAlpha()
      .raw()
      .toBuffer();

    const initialInside = new Uint8Array(total);
    const lumGrid = new Float32Array(total);

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const localIdx = row * width + col;
        initialInside[localIdx] = guideRaw[localIdx * 4 + 3] >= 128 ? 1 : 0;

        const srcX = x + col;
        const srcY = y + row;
        if (srcX >= 0 && srcY >= 0 && srcX < fullW && srcY < fullH) {
          const srcIdx = (srcY * fullW + srcX) * 4;
          lumGrid[localIdx] =
            (0.299 * sourceRaw[srcIdx] +
              0.587 * sourceRaw[srcIdx + 1] +
              0.114 * sourceRaw[srcIdx + 2]) /
            255;
        } else {
          lumGrid[localIdx] = 1;
        }
      }
    }

    const maxPeel = hotspot.id === 'about' ? 14 : 2;
    const bridgeRadius = hotspot.id === 'about' ? 2 : 1;
    // For About Me, allow deep ink-snap peeling around hair/torso/pillow (y < 658)
    // while keeping the lower halftone blanket contour intact (max 1px outer trim).
    const peelCutoffRow = hotspot.id === 'about' ? 658 - y : height;
    const refinedAlpha = refineObjectMask(
      initialInside,
      lumGrid,
      width,
      height,
      maxPeel,
      bridgeRadius,
      peelCutoffRow
    );

    const out = Buffer.alloc(total * 4);
    for (let i = 0; i < total; i++) {
      const a = refinedAlpha[i];
      if (a === 0) continue;
      const lum = lumGrid[i];
      const px = i * 4;
      out[px] = Math.round(lum * ACCENT_RGB[0]);
      out[px + 1] = Math.round(lum * ACCENT_RGB[1]);
      out[px + 2] = Math.round(lum * ACCENT_RGB[2]);
      out[px + 3] = a;
    }

    const outPath = path.join(OUT_DIR, `${hotspot.id}.webp`);
    await sharp(out, { raw: { width, height, channels: 4 } })
      .webp({ quality: 92, alphaQuality: 100, effort: 6 })
      .toFile(outPath);

    const stat = await fs.stat(outPath);
    console.log(
      `  -> ${hotspot.id}.webp (${ACCENT_HEX}, ${width}x${height} @ ${x},${y}): ${(stat.size / 1024).toFixed(1)} KB`
    );
  }
}

generateOverlays().catch((err) => {
  console.error('Failed to generate object overlays:', err);
  process.exitCode = 1;
});

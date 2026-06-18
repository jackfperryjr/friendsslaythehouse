// One-off tool: the source character sheets in assets/characters are not on a clean
// integer grid, so we can't just hand Phaser a frameWidth/frameHeight. Instead we scan
// the alpha channel to find each frame's actual bounding box and export trimmed PNGs,
// one file per frame, grouped by row. Run with: npm run slice-sprites
import fs from 'fs';
import path from 'path';
import { PNG } from 'pngjs';

// Two thresholds: a high one to find clean gaps between frames (low-alpha
// anti-aliasing noise between frames otherwise causes the sheet to be sliced
// into dozens of tiny slivers instead of one frame per character pose), and a
// low one when computing the final tight crop so we keep soft edges.
const BAND_ALPHA_THRESHOLD = 150;
const CROP_ALPHA_THRESHOLD = 10;
const SRC_DIR = path.resolve('public/assets/characters');
const CHARACTERS = ['callum', 'carter', 'conrad', 'mom', 'dad'];

function findBands(hasContent, length) {
  const bands = [];
  let start = -1;
  for (let i = 0; i < length; i++) {
    if (hasContent(i)) {
      if (start === -1) start = i;
    } else if (start !== -1) {
      bands.push([start, i - 1]);
      start = -1;
    }
  }
  if (start !== -1) bands.push([start, length - 1]);
  return bands;
}

function rowHasContent(png, y) {
  for (let x = 0; x < png.width; x++) {
    if (png.data[(png.width * y + x) * 4 + 3] > BAND_ALPHA_THRESHOLD) return true;
  }
  return false;
}

function colHasContentInBand(png, x, yStart, yEnd) {
  for (let y = yStart; y <= yEnd; y++) {
    if (png.data[(png.width * y + x) * 4 + 3] > BAND_ALPHA_THRESHOLD) return true;
  }
  return false;
}

function tightBoundingBox(png, xStart, xEnd, yStart, yEnd) {
  let minX = xEnd, maxX = xStart, minY = yEnd, maxY = yStart;
  for (let y = yStart; y <= yEnd; y++) {
    for (let x = xStart; x <= xEnd; x++) {
      if (png.data[(png.width * y + x) * 4 + 3] > CROP_ALPHA_THRESHOLD) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, maxX, minY, maxY };
}

function cropFrame(png, box, padding = 2) {
  const x0 = Math.max(0, box.minX - padding);
  const y0 = Math.max(0, box.minY - padding);
  const x1 = Math.min(png.width - 1, box.maxX + padding);
  const y1 = Math.min(png.height - 1, box.maxY + padding);
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const out = new PNG({ width: w, height: h });
  PNG.bitblt(png, out, x0, y0, w, h, 0, 0);
  return out;
}

for (const name of CHARACTERS) {
  const srcPath = path.join(SRC_DIR, `${name}.png`);
  if (!fs.existsSync(srcPath)) {
    console.warn(`skip ${name}: ${srcPath} not found`);
    continue;
  }
  const png = PNG.sync.read(fs.readFileSync(srcPath));
  const rowBands = findBands((y) => rowHasContent(png, y), png.height);
  const outDir = path.join(SRC_DIR, name);
  fs.mkdirSync(outDir, { recursive: true });

  const manifest = { rows: [] };
  rowBands.forEach(([yStart, yEnd], rowIndex) => {
    const colBands = findBands((x) => colHasContentInBand(png, x, yStart, yEnd), png.width);
    const frames = [];
    colBands.forEach(([xStart, xEnd], colIndex) => {
      // Search a bit beyond the high-threshold band so soft anti-aliased edges
      // right at the boundary aren't clipped; gaps between real frames are wide
      // enough that this can't bleed into a neighboring frame.
      const margin = 15;
      const searchXStart = Math.max(0, xStart - margin);
      const searchXEnd = Math.min(png.width - 1, xEnd + margin);
      const searchYStart = Math.max(0, yStart - margin);
      const searchYEnd = Math.min(png.height - 1, yEnd + margin);
      const box = tightBoundingBox(png, searchXStart, searchXEnd, searchYStart, searchYEnd);
      const cropped = cropFrame(png, box);
      const fileName = `row${rowIndex}_col${colIndex}.png`;
      fs.writeFileSync(path.join(outDir, fileName), PNG.sync.write(cropped));
      frames.push({ file: fileName, width: cropped.width, height: cropped.height });
    });
    manifest.rows.push({ row: rowIndex, frameCount: frames.length, frames });
  });

  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`${name}: ${rowBands.length} rows ->`, manifest.rows.map((r) => r.frameCount));
}

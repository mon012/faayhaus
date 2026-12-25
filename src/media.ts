// Build-time check of a product photo's background. Most of the catalog is shot on pure white,
// which the redesigned pages multiply into the paper so the object sits on the page itself.
// Kitchen photographs must not get that treatment, so each file is measured, not guessed.
import sharp from 'sharp';
import { join } from 'node:path';
import { img } from './lib';

const seen = new Map<string, Promise<string>>();
const measure = async (path: string) => {
  try {
    const n = 20;
    const data = await sharp(join(process.cwd(), 'public', path)).flatten({ background: '#fff' }).toColourspace('srgb').resize(n, n, { fit: 'fill' }).raw().toBuffer();
    const at = (x: number, y: number) => Math.min(...data.subarray((y * n + x) * 3, (y * n + x) * 3 + 3));
    const border = Array.from({ length: n }, (_, i) => [at(i, 0), at(i, n - 1), at(0, i), at(n - 1, i)]).flat().sort((a, b) => b - a);
    // The object may run off the frame, so the paper only has to hold just over half of the edge.
    const paper = border[Math.floor(border.length * 0.55)];
    return paper >= 252 ? 'cutout' : paper >= 240 ? 'cutout near' : '';
  } catch {
    return '';
  }
};
/** Class for an <img>: `cutout`, `cutout near` (off-white, lifted slightly) or nothing. */
export const cutoutClass = (url = '') => {
  const path = img(url);
  if (!seen.has(path)) seen.set(path, measure(path));
  return seen.get(path)!;
};

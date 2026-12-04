import { getColor, type ColorId } from '@/constants/colors';
import type { HarmonyLevel, HarmonyResult } from '@/lib/harmony/types';
import type { ClothingItem } from '@/types/wardrobe';

export const LEVEL_THRESHOLDS = { great: 80, good: 55 } as const;

export function levelForScore(score: number): HarmonyLevel {
  if (score >= LEVEL_THRESHOLDS.great) return 'great';
  if (score >= LEVEL_THRESHOLDS.good) return 'good';
  return 'risky';
}

function result(score: number, rule: HarmonyResult['rule'], colors: ColorId[]): HarmonyResult {
  return { score, level: levelForScore(score), rule, colors };
}

/** Shortest distance between two hues on the color wheel, 0–180. */
export function hueDistance(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// Neighbors on a 12-step wheel are 30° apart; up to two steps counts as analogous
// (red–orange, blue–purple, pink–purple).
const ANALOGOUS_MAX = 60;
const COMPLEMENTARY_MIN = 130;

/**
 * Scores two colors. Rules are checked from most to least specific; the first
 * one that applies explains the result.
 */
export function evaluateColorPair(a: ColorId, b: ColorId): HarmonyResult {
  const A = getColor(a);
  const B = getColor(b);

  if (a === b) {
    return A.neutral ? result(85, 'neutral', [a, b]) : result(72, 'monochrome', [a]);
  }

  // Shades of one color (navy + light blue, beige + brown).
  if (A.family === B.family && A.lightness !== B.lightness) {
    return result(88, 'tone-on-tone', [a, b]);
  }

  if (A.neutral || B.neutral) {
    if (A.neutral && B.neutral) return result(85, 'neutral', [a, b]);
    // Put the neutral color first: "<neutral> nötr bir renk, <accent> ile uyar".
    return result(90, 'neutral', A.neutral ? [a, b] : [b, a]);
  }

  if (A.hue !== null && B.hue !== null) {
    const d = hueDistance(A.hue, B.hue);
    if (d <= ANALOGOUS_MAX) return result(78, 'analogous', [a, b]);
    if (d >= COMPLEMENTARY_MIN) return result(80, 'complementary', [a, b]);
  }

  if (A.temperature === B.temperature) {
    return result(62, 'temperature', [a, b]);
  }

  return result(35, 'clash', [a, b]);
}

function itemColors(item: ClothingItem): ColorId[] {
  return item.secondaryColor ? [item.primaryColor, item.secondaryColor] : [item.primaryColor];
}

/**
 * Scores two clothing items. The primary colors decide the result; secondary
 * colors can pull it down when they clash.
 */
export function evaluateItemPair(a: ClothingItem, b: ClothingItem): HarmonyResult {
  const main = evaluateColorPair(a.primaryColor, b.primaryColor);

  let worst: HarmonyResult | null = null;
  for (const ca of itemColors(a)) {
    for (const cb of itemColors(b)) {
      if (ca === a.primaryColor && cb === b.primaryColor) continue;
      const r = evaluateColorPair(ca, cb);
      if (!worst || r.score < worst.score) worst = r;
    }
  }

  if (!worst || worst.level !== 'risky' || main.level === 'risky') {
    return main;
  }

  const score = Math.round(main.score * 0.75 + worst.score * 0.25);
  const level = levelForScore(score);
  // If the secondary clash drags the pair into "risky", explain that clash.
  return level === 'risky' ? { ...worst, score, level } : { ...main, score, level };
}

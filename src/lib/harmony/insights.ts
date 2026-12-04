import type { CategoryId } from '@/constants/categories';
import { getColor, type ColorId } from '@/constants/colors';
import type { StyleInsight, StyleInsightId } from '@/lib/harmony/types';
import { hashString } from '@/lib/harmony/variant';
import type { ClothingItem } from '@/types/wardrobe';

/** Higher = more specific / more instructive; shown first. */
const PRIORITY: Record<StyleInsightId, number> = {
  'color-echo': 9,
  'framing-layer': 8,
  'value-contrast-classic': 7,
  'value-contrast-reverse': 7,
  'accent-small': 6,
  'long-line': 6,
  'rule-60-30-10': 5,
  'neutral-anchor': 4,
  texture: 3,
  'three-colors': 1,
};

const SMALL_PIECES: CategoryId[] = ['shoes', 'accessory'];

function colorsOf(item: ClothingItem): ColorId[] {
  return item.secondaryColor ? [item.primaryColor, item.secondaryColor] : [item.primaryColor];
}

function find(items: ClothingItem[], category: CategoryId) {
  return items.find((item) => item.category === category);
}

/**
 * Styling observations that go beyond "do these colors match": light/dark
 * balance, proportions, where the accent color sits, layering and texture.
 * Works for a pair of items ("Bununla ne giyerim?") or a full outfit.
 *
 * Sorted by priority; ties are broken by `key` so different outfits surface
 * different insights.
 */
export function getStyleInsights(items: ClothingItem[], key: string): StyleInsight[] {
  const insights: StyleInsight[] = [];
  const add = (id: StyleInsightId, colors: ColorId[], categories: CategoryId[] = []) =>
    insights.push({ id, colors, categories });

  const top = find(items, 'top');
  const bottom = find(items, 'bottom');
  const shoes = find(items, 'shoes');
  const outerwear = find(items, 'outerwear');
  const isFullOutfit = items.length >= 3;

  // A color repeated across pieces ties the outfit together. Plain neutral
  // repeats (black + black) are too common to be worth pointing out, unless
  // the repeat comes from a pattern (secondary color).
  const seen = new Map<ColorId, { categories: CategoryId[]; viaSecondary: boolean }>();
  for (const item of items) {
    for (const color of colorsOf(item)) {
      const entry = seen.get(color) ?? { categories: [], viaSecondary: false };
      if (!entry.categories.includes(item.category)) entry.categories.push(item.category);
      if (color === item.secondaryColor) entry.viaSecondary = true;
      seen.set(color, entry);
    }
  }
  for (const [color, entry] of seen) {
    if (entry.categories.length >= 2 && (!getColor(color).neutral || entry.viaSecondary)) {
      add('color-echo', [color], entry.categories);
      break;
    }
  }

  // Neutral layer over a colorful top.
  if (outerwear && top && getColor(outerwear.primaryColor).neutral && !getColor(top.primaryColor).neutral) {
    add('framing-layer', [outerwear.primaryColor, top.primaryColor]);
  }

  // Light/dark balance between the two halves.
  if (top && bottom) {
    const t = getColor(top.primaryColor).lightness;
    const b = getColor(bottom.primaryColor).lightness;
    if (t === 'light' && b === 'dark') add('value-contrast-classic', [top.primaryColor, bottom.primaryColor]);
    if (t === 'dark' && b === 'light') add('value-contrast-reverse', [top.primaryColor, bottom.primaryColor]);
  }

  // Bottom and shoes in the same value make one long line.
  if (bottom && shoes) {
    const b = getColor(bottom.primaryColor).lightness;
    const s = getColor(shoes.primaryColor).lightness;
    if (b === s && b !== 'medium') add('long-line', [bottom.primaryColor, shoes.primaryColor]);
  }

  // Where the vivid colors are.
  const vivid = items.filter((item) => colorsOf(item).some((c) => !getColor(c).neutral));
  const vividFamilies = new Set(
    items.flatMap(colorsOf).filter((c) => !getColor(c).neutral).map((c) => getColor(c).family)
  );

  if (vivid.length === 1 && items.length >= 2) {
    const accentItem = vivid[0];
    const accent = colorsOf(accentItem).find((c) => !getColor(c).neutral) ?? accentItem.primaryColor;
    if (SMALL_PIECES.includes(accentItem.category)) {
      add('accent-small', [accent], [accentItem.category]);
    } else if (isFullOutfit && vividFamilies.size === 1) {
      add('rule-60-30-10', [accent], [accentItem.category]);
    }
  }

  if (shoes && getColor(shoes.primaryColor).neutral && vivid.length > 0 && !vivid.includes(shoes)) {
    add('neutral-anchor', [shoes.primaryColor]);
  }

  // Little color contrast: texture becomes the main event.
  const families = new Set(items.map((item) => getColor(item.primaryColor).family));
  if (isFullOutfit && (vividFamilies.size === 0 || families.size === 1)) {
    add('texture', []);
  }

  const distinctColors = new Set(items.flatMap(colorsOf));
  if (isFullOutfit && distinctColors.size >= 2 && distinctColors.size <= 3) {
    add('three-colors', [...distinctColors]);
  }

  return insights.sort(
    (a, b) =>
      PRIORITY[b.id] - PRIORITY[a.id] ||
      hashString(key + a.id) - hashString(key + b.id)
  );
}

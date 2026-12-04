import type { CategoryId } from '@/constants/categories';
import { getColor, type ColorId } from '@/constants/colors';
import { evaluateItemPair, levelForScore } from '@/lib/harmony/pair';
import type { HarmonyResult, HarmonyRuleId, ItemMatch, Outfit } from '@/lib/harmony/types';
import type { ClothingItem } from '@/types/wardrobe';

/** Display/order of categories inside an outfit. */
export const OUTFIT_ORDER: CategoryId[] = ['outerwear', 'top', 'bottom', 'shoes', 'accessory'];
/** Every suggested outfit has one of each. */
export const REQUIRED_CATEGORIES: CategoryId[] = ['top', 'bottom', 'shoes'];

/** When explaining a good outfit, prefer the rule that teaches the most. */
const RULE_INTEREST: Record<HarmonyRuleId, number> = {
  complementary: 6,
  analogous: 5,
  'tone-on-tone': 4,
  monochrome: 3,
  temperature: 2,
  neutral: 1,
  clash: 0,
  busy: 0,
};

/** A clash between any two pieces caps the outfit just above that clash. */
const CLASH_CAP_MARGIN = 15;
const BUSY_MIN_FAMILIES = 3;
const BUSY_SCORE = 45;

export function evaluateOutfit(items: ClothingItem[]): HarmonyResult {
  const pairs: HarmonyResult[] = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      pairs.push(evaluateItemPair(items[i], items[j]));
    }
  }
  if (pairs.length === 0) {
    const color = items[0]?.primaryColor ?? 'black';
    return { score: 100, level: 'great', rule: 'neutral', colors: [color] };
  }

  // Too many vivid colors competing.
  const accents = new Map<string, ColorId>();
  for (const item of items) {
    for (const id of [item.primaryColor, item.secondaryColor]) {
      if (!id) continue;
      const color = getColor(id);
      if (!color.neutral && !accents.has(color.family)) accents.set(color.family, id);
    }
  }
  if (accents.size >= BUSY_MIN_FAMILIES) {
    return {
      score: BUSY_SCORE,
      level: levelForScore(BUSY_SCORE),
      rule: 'busy',
      colors: [...accents.values()],
    };
  }

  const average = pairs.reduce((sum, p) => sum + p.score, 0) / pairs.length;
  const worst = pairs.reduce((a, b) => (b.score < a.score ? b : a));

  if (worst.level === 'risky') {
    const score = Math.round(Math.min(average, worst.score + CLASH_CAP_MARGIN));
    return { ...worst, score, level: levelForScore(score) };
  }

  const score = Math.round(average);
  const featured = pairs.reduce((a, b) =>
    RULE_INTEREST[b.rule] > RULE_INTEREST[a.rule] ||
    (RULE_INTEREST[b.rule] === RULE_INTEREST[a.rule] && b.score > a.score)
      ? b
      : a
  );
  return { ...featured, score, level: levelForScore(score) };
}

function sortByOutfitOrder(items: ClothingItem[]): ClothingItem[] {
  return [...items].sort(
    (a, b) => OUTFIT_ORDER.indexOf(a.category) - OUTFIT_ORDER.indexOf(b.category)
  );
}

/** Items from other categories that go with `source`, best first, grouped by category. */
export function findMatches(
  source: ClothingItem,
  wardrobe: ClothingItem[]
): { category: CategoryId; matches: ItemMatch[] }[] {
  return OUTFIT_ORDER.filter((category) => category !== source.category)
    .map((category) => ({
      category,
      matches: wardrobe
        .filter((item) => item.category === category)
        .map((item) => ({ item, harmony: evaluateItemPair(source, item) }))
        .sort((a, b) => b.harmony.score - a.harmony.score),
    }))
    .filter((group) => group.matches.length > 0);
}

/** Small seeded PRNG so suggestions are reproducible for a given seed. */
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(array: T[], random: () => number): T[] {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const MAX_BASE_COMBINATIONS = 3000;
const MAX_SUGGESTIONS = 30;
const FALLBACK_SUGGESTIONS = 5;

export type OutfitSuggestions =
  | { status: 'missing'; missing: CategoryId[] }
  | { status: 'ok'; outfits: Outfit[] };

/** Adds the optional piece from `pool` that keeps the outfit's level, if any. */
function withBestOptional(outfit: Outfit, pool: ClothingItem[]): Outfit {
  let best = outfit;
  for (const candidate of pool) {
    const items = sortByOutfitOrder([...outfit.items, candidate]);
    const harmony = evaluateOutfit(items);
    const keepsLevel = harmony.level === outfit.harmony.level || harmony.level === 'great';
    if (keepsLevel && (best === outfit || harmony.score > best.harmony.score)) {
      best = { items, harmony };
    }
  }
  return best;
}

/**
 * Builds a varied list of outfit suggestions: top + bottom + shoes, plus a
 * matching outerwear / accessory when one fits. Great outfits come first in a
 * shuffled order, then good ones; risky outfits are shown only as a fallback.
 */
export function suggestOutfits(wardrobe: ClothingItem[], seed: number): OutfitSuggestions {
  const byCategory = (c: CategoryId) => wardrobe.filter((item) => item.category === c);
  const missing = REQUIRED_CATEGORIES.filter((c) => byCategory(c).length === 0);
  if (missing.length > 0) return { status: 'missing', missing };

  const random = mulberry32(seed);
  const tops = byCategory('top');
  const bottoms = byCategory('bottom');
  const shoes = byCategory('shoes');

  let bases: ClothingItem[][] = [];
  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const shoe of shoes) bases.push([top, bottom, shoe]);
    }
  }
  if (bases.length > MAX_BASE_COMBINATIONS) {
    bases = shuffle(bases, random).slice(0, MAX_BASE_COMBINATIONS);
  }

  const scored: Outfit[] = bases.map((items) => ({ items, harmony: evaluateOutfit(items) }));
  const great = shuffle(scored.filter((o) => o.harmony.level === 'great'), random);
  const good = shuffle(scored.filter((o) => o.harmony.level === 'good'), random);

  let picked = [...great, ...good].slice(0, MAX_SUGGESTIONS);
  if (picked.length === 0) {
    picked = [...scored]
      .sort((a, b) => b.harmony.score - a.harmony.score)
      .slice(0, FALLBACK_SUGGESTIONS);
  }

  const outerwear = byCategory('outerwear');
  const accessories = byCategory('accessory');
  const outfits = picked.map((outfit) =>
    withBestOptional(withBestOptional(outfit, outerwear), accessories)
  );

  return { status: 'ok', outfits };
}

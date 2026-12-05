import { getColor } from '@/constants/colors';
import { OUTFIT_ORDER } from '@/lib/harmony/outfit';
import type { SavedOutfit } from '@/types/outfit';
import type { ClothingItem } from '@/types/wardrobe';

/** Looks up an outfit's pieces in the wardrobe, in outfit display order. */
export function resolveOutfitItems(
  outfit: Pick<SavedOutfit, 'itemIds'>,
  wardrobe: ClothingItem[]
): ClothingItem[] {
  const byId = new Map(wardrobe.map((item) => [item.id, item]));
  return outfit.itemIds
    .map((id) => byId.get(id))
    .filter((item): item is ClothingItem => item !== undefined)
    .sort((a, b) => OUTFIT_ORDER.indexOf(a.category) - OUTFIT_ORDER.indexOf(b.category));
}

/**
 * Name shown when the user didn't give one, built from the main colors:
 * "Beyaz-lacivert kombin". Prefers top and bottom, then whatever is there.
 */
export function generatedOutfitName(items: ClothingItem[]): string {
  const preferred = [
    items.find((i) => i.category === 'top'),
    items.find((i) => i.category === 'bottom'),
    ...items,
  ].filter((i): i is ClothingItem => i !== undefined);

  const labels: string[] = [];
  for (const item of preferred) {
    const label = getColor(item.primaryColor).label;
    if (!labels.includes(label)) labels.push(label);
    if (labels.length === 2) break;
  }
  if (labels.length === 0) return 'Kombin';
  const [first, second] = labels;
  return second
    ? `${first}-${second.toLocaleLowerCase('tr-TR')} kombin`
    : `${first} kombin`;
}

export function outfitDisplayName(outfit: Pick<SavedOutfit, 'name'>, items: ClothingItem[]): string {
  return outfit.name ?? generatedOutfitName(items);
}

/** Minimum pieces for a saved outfit. */
export const MIN_OUTFIT_ITEMS = 2;

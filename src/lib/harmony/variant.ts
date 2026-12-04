import type { ClothingItem } from '@/types/wardrobe';

/** FNV-1a string hash: small, fast and stable across runs. */
export function hashString(value: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Picks a stable index for `key`, so the same pieces always get the same
 * wording while different pieces get different wordings.
 */
export function pickVariant(count: number, key: string): number {
  return count <= 1 ? 0 : hashString(key) % count;
}

/** Order-independent key for a group of items. */
export function itemsKey(items: Pick<ClothingItem, 'id'>[]): string {
  return items
    .map((item) => item.id)
    .sort()
    .join('|');
}

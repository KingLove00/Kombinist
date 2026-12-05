import type { NewSavedOutfit, SavedOutfit, SavedOutfitPatch } from '@/types/outfit';

/**
 * Persistence contract for saved outfits. Like `WardrobeRepository`, the UI
 * only reaches it through hooks, so a Supabase implementation can replace the
 * local one in `src/data/index.ts`.
 */
export interface OutfitRepository {
  /** Newest first. */
  list(): Promise<SavedOutfit[]>;
  get(id: string): Promise<SavedOutfit | null>;
  create(input: NewSavedOutfit): Promise<SavedOutfit>;
  update(id: string, patch: SavedOutfitPatch): Promise<SavedOutfit>;
  delete(id: string): Promise<void>;

  /** Saved outfits that contain the given clothing item. */
  listByItem(itemId: string): Promise<SavedOutfit[]>;
  /** Deletes every saved outfit that contains the item. */
  deleteByItem(itemId: string): Promise<void>;
  /**
   * Removes the item from every saved outfit and records the removal on each
   * outfit. Outfits left with no pieces are deleted.
   */
  detachItem(itemId: string): Promise<void>;
}

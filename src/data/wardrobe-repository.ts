import type {
  ClothingItem,
  ClothingItemFilter,
  ClothingItemPatch,
  NewClothingItem,
} from '@/types/wardrobe';

/**
 * Persistence contract for wardrobe items. The UI only talks to this
 * interface (via hooks), so the local SQLite implementation can be replaced
 * by a Supabase one without touching screens.
 *
 * Implementations own the photo too: `create` stores the picked image and
 * `delete` removes it.
 */
export interface WardrobeRepository {
  list(filter?: ClothingItemFilter): Promise<ClothingItem[]>;
  get(id: string): Promise<ClothingItem | null>;
  create(input: NewClothingItem): Promise<ClothingItem>;
  update(id: string, patch: ClothingItemPatch): Promise<ClothingItem>;
  delete(id: string): Promise<void>;
}

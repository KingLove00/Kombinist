import type { CategoryId } from '@/constants/categories';
import type { ColorId } from '@/constants/colors';

export type ClothingItem = {
  /** UUID, compatible with a Postgres `uuid` column. */
  id: string;
  category: CategoryId;
  primaryColor: ColorId;
  secondaryColor: ColorId | null;
  name: string | null;
  /**
   * Storage-relative path of the photo (e.g. `wardrobe/<id>.jpg`).
   * Resolve it with `imageStorage.getUri()` before displaying.
   */
  imagePath: string;
  /** ISO 8601 timestamps. */
  createdAt: string;
  updatedAt: string;
};

export type NewClothingItem = {
  category: CategoryId;
  primaryColor: ColorId;
  secondaryColor: ColorId | null;
  name: string | null;
  /** Temporary URI from the camera or gallery picker. */
  sourceImageUri: string;
};

export type ClothingItemPatch = Partial<
  Pick<ClothingItem, 'category' | 'primaryColor' | 'secondaryColor' | 'name'>
>;

export type ClothingItemFilter = {
  category?: CategoryId;
};

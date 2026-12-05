/** An outfit the user saved to "Kombinlerim". */
export type SavedOutfit = {
  /** UUID, compatible with a Postgres `uuid` column. */
  id: string;
  /** User-given name; `null` means "show a generated name". */
  name: string | null;
  /** Clothing item ids, in display order. */
  itemIds: string[];
  /**
   * How many pieces were removed because they were deleted from the wardrobe
   * (the user chose to keep the outfit). Shown as a note on the outfit.
   */
  removedItemCount: number;
  /** ISO 8601 timestamps. */
  createdAt: string;
  updatedAt: string;
};

export type NewSavedOutfit = {
  name: string | null;
  itemIds: string[];
};

export type SavedOutfitPatch = Partial<NewSavedOutfit>;

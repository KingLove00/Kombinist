import { randomUUID } from 'expo-crypto';

import { isCategoryId } from '@/constants/categories';
import { isColorId } from '@/constants/colors';
import type { ImageStorage } from '@/data/image-storage';
import { getDatabase } from '@/data/local/database';
import type { WardrobeRepository } from '@/data/wardrobe-repository';
import type {
  ClothingItem,
  ClothingItemFilter,
  ClothingItemPatch,
  NewClothingItem,
} from '@/types/wardrobe';

type ClothingItemRow = {
  id: string;
  category: string;
  primary_color: string;
  secondary_color: string | null;
  name: string | null;
  image_path: string;
  created_at: string;
  updated_at: string;
};

const IMAGE_DIR = 'wardrobe';

function toItem(row: ClothingItemRow): ClothingItem {
  if (!isCategoryId(row.category) || !isColorId(row.primary_color)) {
    throw new Error(`Invalid clothing item row: ${row.id}`);
  }
  return {
    id: row.id,
    category: row.category,
    primaryColor: row.primary_color,
    secondaryColor:
      row.secondary_color && isColorId(row.secondary_color) ? row.secondary_color : null,
    name: row.name,
    imagePath: row.image_path,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SQLiteWardrobeRepository implements WardrobeRepository {
  constructor(private readonly images: ImageStorage) {}

  async list(filter?: ClothingItemFilter): Promise<ClothingItem[]> {
    const db = await getDatabase();
    const rows = filter?.category
      ? await db.getAllAsync<ClothingItemRow>(
          'SELECT * FROM clothing_items WHERE category = ? ORDER BY created_at DESC',
          filter.category
        )
      : await db.getAllAsync<ClothingItemRow>(
          'SELECT * FROM clothing_items ORDER BY created_at DESC'
        );
    return rows.map(toItem);
  }

  async get(id: string): Promise<ClothingItem | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ClothingItemRow>(
      'SELECT * FROM clothing_items WHERE id = ?',
      id
    );
    return row ? toItem(row) : null;
  }

  async create(input: NewClothingItem): Promise<ClothingItem> {
    const db = await getDatabase();
    const id = randomUUID();
    const now = new Date().toISOString();
    const imagePath = `${IMAGE_DIR}/${id}.jpg`;

    await this.images.save(input.sourceImageUri, imagePath);
    try {
      await db.runAsync(
        `INSERT INTO clothing_items
           (id, category, primary_color, secondary_color, name, image_path, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        input.category,
        input.primaryColor,
        input.secondaryColor,
        input.name,
        imagePath,
        now,
        now
      );
    } catch (error) {
      await this.images.delete(imagePath);
      throw error;
    }

    return {
      id,
      category: input.category,
      primaryColor: input.primaryColor,
      secondaryColor: input.secondaryColor,
      name: input.name,
      imagePath,
      createdAt: now,
      updatedAt: now,
    };
  }

  async update(id: string, patch: ClothingItemPatch): Promise<ClothingItem> {
    const existing = await this.get(id);
    if (!existing) {
      throw new Error(`Clothing item not found: ${id}`);
    }
    const next: ClothingItem = { ...existing, ...patch, updatedAt: new Date().toISOString() };

    const db = await getDatabase();
    await db.runAsync(
      `UPDATE clothing_items
         SET category = ?, primary_color = ?, secondary_color = ?, name = ?, updated_at = ?
       WHERE id = ?`,
      next.category,
      next.primaryColor,
      next.secondaryColor,
      next.name,
      next.updatedAt,
      id
    );
    return next;
  }

  async delete(id: string): Promise<void> {
    const existing = await this.get(id);
    if (!existing) return;

    const db = await getDatabase();
    await db.runAsync('DELETE FROM clothing_items WHERE id = ?', id);
    await this.images.delete(existing.imagePath);
  }
}

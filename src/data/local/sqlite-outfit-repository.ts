import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { getDatabase } from '@/data/local/database';
import type { OutfitRepository } from '@/data/outfit-repository';
import type { NewSavedOutfit, SavedOutfit, SavedOutfitPatch } from '@/types/outfit';

type OutfitRow = {
  id: string;
  name: string | null;
  removed_item_count: number;
  created_at: string;
  updated_at: string;
};

type OutfitItemRow = {
  outfit_id: string;
  item_id: string;
};

async function attachItems(db: SQLiteDatabase, rows: OutfitRow[]): Promise<SavedOutfit[]> {
  if (rows.length === 0) return [];
  const placeholders = rows.map(() => '?').join(', ');
  const links = await db.getAllAsync<OutfitItemRow>(
    `SELECT outfit_id, item_id FROM outfit_items
      WHERE outfit_id IN (${placeholders})
      ORDER BY position`,
    rows.map((r) => r.id)
  );
  const byOutfit = new Map<string, string[]>();
  for (const link of links) {
    const ids = byOutfit.get(link.outfit_id) ?? [];
    ids.push(link.item_id);
    byOutfit.set(link.outfit_id, ids);
  }
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    itemIds: byOutfit.get(row.id) ?? [],
    removedItemCount: row.removed_item_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

async function replaceItems(db: SQLiteDatabase, outfitId: string, itemIds: string[]) {
  await db.runAsync('DELETE FROM outfit_items WHERE outfit_id = ?', outfitId);
  const unique = [...new Set(itemIds)];
  for (let position = 0; position < unique.length; position++) {
    await db.runAsync(
      'INSERT INTO outfit_items (outfit_id, item_id, position) VALUES (?, ?, ?)',
      outfitId,
      unique[position],
      position
    );
  }
}

export class SQLiteOutfitRepository implements OutfitRepository {
  async list(): Promise<SavedOutfit[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<OutfitRow>('SELECT * FROM outfits ORDER BY created_at DESC');
    return attachItems(db, rows);
  }

  async get(id: string): Promise<SavedOutfit | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<OutfitRow>('SELECT * FROM outfits WHERE id = ?', id);
    if (!row) return null;
    const [outfit] = await attachItems(db, [row]);
    return outfit;
  }

  async create(input: NewSavedOutfit): Promise<SavedOutfit> {
    const db = await getDatabase();
    const id = randomUUID();
    const now = new Date().toISOString();

    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT INTO outfits (id, name, removed_item_count, created_at, updated_at)
         VALUES (?, ?, 0, ?, ?)`,
        id,
        input.name,
        now,
        now
      );
      await replaceItems(db, id, input.itemIds);
    });

    return {
      id,
      name: input.name,
      itemIds: [...new Set(input.itemIds)],
      removedItemCount: 0,
      createdAt: now,
      updatedAt: now,
    };
  }

  async update(id: string, patch: SavedOutfitPatch): Promise<SavedOutfit> {
    const existing = await this.get(id);
    if (!existing) {
      throw new Error(`Outfit not found: ${id}`);
    }
    const now = new Date().toISOString();
    const name = patch.name !== undefined ? patch.name : existing.name;
    const itemIds = patch.itemIds ?? existing.itemIds;
    // Editing the pieces means the user has dealt with any removed ones.
    const removedItemCount = patch.itemIds ? 0 : existing.removedItemCount;

    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'UPDATE outfits SET name = ?, removed_item_count = ?, updated_at = ? WHERE id = ?',
        name,
        removedItemCount,
        now,
        id
      );
      if (patch.itemIds) {
        await replaceItems(db, id, patch.itemIds);
      }
    });

    return { ...existing, name, itemIds: [...new Set(itemIds)], removedItemCount, updatedAt: now };
  }

  async delete(id: string): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM outfit_items WHERE outfit_id = ?', id);
      await db.runAsync('DELETE FROM outfits WHERE id = ?', id);
    });
  }

  async listByItem(itemId: string): Promise<SavedOutfit[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<OutfitRow>(
      `SELECT o.* FROM outfits o
         JOIN outfit_items oi ON oi.outfit_id = o.id
        WHERE oi.item_id = ?
        ORDER BY o.created_at DESC`,
      itemId
    );
    return attachItems(db, rows);
  }

  async deleteByItem(itemId: string): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      const subquery = 'SELECT outfit_id FROM outfit_items WHERE item_id = ?';
      await db.runAsync(`DELETE FROM outfits WHERE id IN (${subquery})`, itemId);
      await db.runAsync(`DELETE FROM outfit_items WHERE outfit_id IN (${subquery})`, itemId);
    });
  }

  async detachItem(itemId: string): Promise<void> {
    const db = await getDatabase();
    const now = new Date().toISOString();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `UPDATE outfits
            SET removed_item_count = removed_item_count + 1, updated_at = ?
          WHERE id IN (SELECT outfit_id FROM outfit_items WHERE item_id = ?)`,
        now,
        itemId
      );
      await db.runAsync('DELETE FROM outfit_items WHERE item_id = ?', itemId);
      // An outfit with no pieces left is meaningless.
      await db.runAsync(
        'DELETE FROM outfits WHERE id NOT IN (SELECT DISTINCT outfit_id FROM outfit_items)'
      );
    });
  }
}

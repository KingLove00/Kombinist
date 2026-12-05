/**
 * The single place that picks the persistence implementation.
 * To move to Supabase, add Supabase-backed classes implementing
 * `WardrobeRepository`, `OutfitRepository` and `ImageStorage`, then swap them in here.
 */
import type { ImageStorage } from '@/data/image-storage';
import { FileImageStorage } from '@/data/local/file-image-storage';
import { SQLiteOutfitRepository } from '@/data/local/sqlite-outfit-repository';
import { SQLiteWardrobeRepository } from '@/data/local/sqlite-wardrobe-repository';
import type { OutfitRepository } from '@/data/outfit-repository';
import type { WardrobeRepository } from '@/data/wardrobe-repository';

export const imageStorage: ImageStorage = new FileImageStorage();
export const wardrobeRepository: WardrobeRepository = new SQLiteWardrobeRepository(imageStorage);
export const outfitRepository: OutfitRepository = new SQLiteOutfitRepository();

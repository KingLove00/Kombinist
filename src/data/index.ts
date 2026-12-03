/**
 * The single place that picks the persistence implementation.
 * To move to Supabase, add Supabase-backed classes implementing
 * `WardrobeRepository` and `ImageStorage`, then swap them in here.
 */
import type { ImageStorage } from '@/data/image-storage';
import { FileImageStorage } from '@/data/local/file-image-storage';
import { SQLiteWardrobeRepository } from '@/data/local/sqlite-wardrobe-repository';
import type { WardrobeRepository } from '@/data/wardrobe-repository';

export const imageStorage: ImageStorage = new FileImageStorage();
export const wardrobeRepository: WardrobeRepository = new SQLiteWardrobeRepository(imageStorage);

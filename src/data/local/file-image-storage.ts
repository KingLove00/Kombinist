import { File, Paths } from 'expo-file-system';

import type { ImageStorage } from '@/data/image-storage';

/**
 * Keeps photos in the app's document directory. Only relative paths are
 * persisted, because the absolute container path can change between app
 * updates on iOS.
 */
export class FileImageStorage implements ImageStorage {
  async save(sourceUri: string, path: string): Promise<void> {
    const target = new File(Paths.document, path);
    target.parentDirectory.create({ intermediates: true, idempotent: true });
    await new File(sourceUri).copy(target, { overwrite: true });
  }

  getUri(path: string): string {
    return new File(Paths.document, path).uri;
  }

  async delete(path: string): Promise<void> {
    const file = new File(Paths.document, path);
    if (file.exists) {
      file.delete();
    }
  }
}

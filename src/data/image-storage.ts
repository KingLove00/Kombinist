/**
 * Stores clothing photos. Paths are relative to the storage root so they stay
 * valid across app updates (local) and map directly to a Supabase Storage
 * object key (remote).
 */
export interface ImageStorage {
  /** Copies the image at `sourceUri` into storage under `path`. */
  save(sourceUri: string, path: string): Promise<void>;
  /** Returns a URI that `expo-image` can display. */
  getUri(path: string): string;
  delete(path: string): Promise<void>;
}

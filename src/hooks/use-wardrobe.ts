import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { outfitRepository, wardrobeRepository } from '@/data';
import { outfitKeys } from '@/hooks/use-outfits';
import type { ClothingItemFilter, ClothingItemPatch, NewClothingItem } from '@/types/wardrobe';

const wardrobeKeys = {
  all: ['clothing-items'] as const,
  lists: () => [...wardrobeKeys.all, 'list'] as const,
  list: (filter: ClothingItemFilter) => [...wardrobeKeys.lists(), filter] as const,
  detail: (id: string) => [...wardrobeKeys.all, 'detail', id] as const,
};

export function useClothingItems(filter: ClothingItemFilter = {}) {
  return useQuery({
    queryKey: wardrobeKeys.list(filter),
    queryFn: () => wardrobeRepository.list(filter),
  });
}

export function useClothingItem(id: string) {
  return useQuery({
    queryKey: wardrobeKeys.detail(id),
    queryFn: () => wardrobeRepository.get(id),
  });
}

export function useAddClothingItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewClothingItem) => wardrobeRepository.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: wardrobeKeys.all }),
  });
}

export function useUpdateClothingItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: ClothingItemPatch }) =>
      wardrobeRepository.update(id, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: wardrobeKeys.all }),
  });
}

/**
 * Deletes a clothing item. `outfits` decides what happens to saved outfits
 * that contain it: `'delete'` removes those outfits, `'keep'` keeps them
 * without this piece.
 */
export function useDeleteClothingItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, outfits }: { id: string; outfits: 'delete' | 'keep' }) => {
      if (outfits === 'delete') {
        await outfitRepository.deleteByItem(id);
      } else {
        await outfitRepository.detachItem(id);
      }
      await wardrobeRepository.delete(id);
    },
    onSuccess: (_data, { id }) => {
      queryClient.removeQueries({ queryKey: wardrobeKeys.detail(id) });
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: wardrobeKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: outfitKeys.all }),
      ]);
    },
  });
}

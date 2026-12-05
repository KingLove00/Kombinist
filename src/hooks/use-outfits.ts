import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { outfitRepository } from '@/data';
import type { NewSavedOutfit, SavedOutfitPatch } from '@/types/outfit';

export const outfitKeys = {
  all: ['outfits'] as const,
  list: () => [...outfitKeys.all, 'list'] as const,
  detail: (id: string) => [...outfitKeys.all, 'detail', id] as const,
  byItem: (itemId: string) => [...outfitKeys.all, 'by-item', itemId] as const,
};

export function useSavedOutfits() {
  return useQuery({
    queryKey: outfitKeys.list(),
    queryFn: () => outfitRepository.list(),
  });
}

export function useSavedOutfit(id: string | undefined) {
  return useQuery({
    queryKey: outfitKeys.detail(id ?? ''),
    queryFn: () => outfitRepository.get(id ?? ''),
    enabled: !!id,
  });
}

/** Saved outfits containing a clothing item (used to warn before deleting it). */
export function useOutfitsWithItem(itemId: string) {
  return useQuery({
    queryKey: outfitKeys.byItem(itemId),
    queryFn: () => outfitRepository.listByItem(itemId),
  });
}

export function useCreateOutfit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewSavedOutfit) => outfitRepository.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: outfitKeys.all }),
  });
}

export function useUpdateOutfit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: SavedOutfitPatch }) =>
      outfitRepository.update(id, patch),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: outfitKeys.all }),
  });
}

export function useDeleteOutfit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => outfitRepository.delete(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: outfitKeys.detail(id) });
      return queryClient.invalidateQueries({ queryKey: outfitKeys.all });
    },
  });
}

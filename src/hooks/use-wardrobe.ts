import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { wardrobeRepository } from '@/data';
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

export function useDeleteClothingItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => wardrobeRepository.delete(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: wardrobeKeys.detail(id) });
      return queryClient.invalidateQueries({ queryKey: wardrobeKeys.lists() });
    },
  });
}

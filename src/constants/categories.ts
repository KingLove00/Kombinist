export const CATEGORIES = [
  { id: 'top', label: 'Üst' },
  { id: 'bottom', label: 'Alt' },
  { id: 'outerwear', label: 'Dış giyim' },
  { id: 'shoes', label: 'Ayakkabı' },
  { id: 'accessory', label: 'Aksesuar' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export function getCategoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function isCategoryId(value: string): value is CategoryId {
  return CATEGORIES.some((c) => c.id === value);
}

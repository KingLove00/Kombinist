/**
 * Clothing color palette. Items store the stable `id`, never the hex value,
 * so the palette can be retuned without migrating data.
 *
 * `neutral` and `temperature` feed the color-harmony rules (MVP step 2).
 */
export type ColorTemperature = 'warm' | 'cool' | 'neutral';

export type ClothingColor = {
  id: string;
  label: string;
  hex: string;
  neutral: boolean;
  temperature: ColorTemperature;
};

export const CLOTHING_COLORS = [
  { id: 'black', label: 'Siyah', hex: '#1C1C1E', neutral: true, temperature: 'neutral' },
  { id: 'white', label: 'Beyaz', hex: '#FFFFFF', neutral: true, temperature: 'neutral' },
  { id: 'gray', label: 'Gri', hex: '#8E8E93', neutral: true, temperature: 'neutral' },
  { id: 'navy', label: 'Lacivert', hex: '#1F2A4D', neutral: true, temperature: 'cool' },
  { id: 'beige', label: 'Bej', hex: '#D9C4A3', neutral: true, temperature: 'warm' },
  { id: 'cream', label: 'Krem', hex: '#F3EAD3', neutral: true, temperature: 'warm' },
  { id: 'brown', label: 'Kahverengi', hex: '#6F4E37', neutral: true, temperature: 'warm' },
  { id: 'blue', label: 'Mavi', hex: '#2F6FDE', neutral: false, temperature: 'cool' },
  { id: 'light-blue', label: 'Açık mavi', hex: '#9CC3F0', neutral: false, temperature: 'cool' },
  { id: 'green', label: 'Yeşil', hex: '#2E8B57', neutral: false, temperature: 'cool' },
  { id: 'khaki', label: 'Haki', hex: '#7C7A4E', neutral: false, temperature: 'warm' },
  { id: 'red', label: 'Kırmızı', hex: '#D7263D', neutral: false, temperature: 'warm' },
  { id: 'burgundy', label: 'Bordo', hex: '#7A1F2B', neutral: false, temperature: 'warm' },
  { id: 'pink', label: 'Pembe', hex: '#F4A6C1', neutral: false, temperature: 'warm' },
  { id: 'orange', label: 'Turuncu', hex: '#F28C28', neutral: false, temperature: 'warm' },
  { id: 'yellow', label: 'Sarı', hex: '#F5C518', neutral: false, temperature: 'warm' },
  { id: 'purple', label: 'Mor', hex: '#7B4FA0', neutral: false, temperature: 'cool' },
] as const satisfies readonly ClothingColor[];

export type ColorId = (typeof CLOTHING_COLORS)[number]['id'];

export function getColor(id: ColorId): ClothingColor {
  return CLOTHING_COLORS.find((c) => c.id === id) ?? CLOTHING_COLORS[0];
}

export function isColorId(value: string): value is ColorId {
  return CLOTHING_COLORS.some((c) => c.id === value);
}

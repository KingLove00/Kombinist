/**
 * Clothing color palette. Items store the stable `id`, never the hex value,
 * so the palette can be retuned without migrating data.
 *
 * The extra attributes feed the color-harmony rules in `src/lib/harmony`:
 * - `neutral`: goes with almost anything (black, white, gray, navy, earth tones)
 * - `temperature`: warm / cool / neutral
 * - `hue`: position on the color wheel in degrees (0 = red, 120 = green,
 *   240 = blue); `null` for achromatic colors
 * - `family`: colors that read as shades of one color (navy, blue, light blue)
 * - `lightness`: rough value, used for tone-on-tone contrast
 */
export type ColorTemperature = 'warm' | 'cool' | 'neutral';
export type ColorLightness = 'light' | 'medium' | 'dark';

export type ClothingColor = {
  id: string;
  label: string;
  hex: string;
  neutral: boolean;
  temperature: ColorTemperature;
  hue: number | null;
  family: string;
  lightness: ColorLightness;
};

export const CLOTHING_COLORS = [
  { id: 'black', label: 'Siyah', hex: '#1C1C1E', neutral: true, temperature: 'neutral', hue: null, family: 'black', lightness: 'dark' },
  { id: 'white', label: 'Beyaz', hex: '#FFFFFF', neutral: true, temperature: 'neutral', hue: null, family: 'white', lightness: 'light' },
  { id: 'gray', label: 'Gri', hex: '#8E8E93', neutral: true, temperature: 'neutral', hue: null, family: 'gray', lightness: 'medium' },
  { id: 'navy', label: 'Lacivert', hex: '#1F2A4D', neutral: true, temperature: 'cool', hue: 225, family: 'blue', lightness: 'dark' },
  { id: 'beige', label: 'Bej', hex: '#D9C4A3', neutral: true, temperature: 'warm', hue: 35, family: 'brown', lightness: 'light' },
  { id: 'cream', label: 'Krem', hex: '#F3EAD3', neutral: true, temperature: 'warm', hue: 45, family: 'brown', lightness: 'light' },
  { id: 'brown', label: 'Kahverengi', hex: '#6F4E37', neutral: true, temperature: 'warm', hue: 25, family: 'brown', lightness: 'dark' },
  { id: 'blue', label: 'Mavi', hex: '#2F6FDE', neutral: false, temperature: 'cool', hue: 220, family: 'blue', lightness: 'medium' },
  { id: 'light-blue', label: 'Açık mavi', hex: '#9CC3F0', neutral: false, temperature: 'cool', hue: 210, family: 'blue', lightness: 'light' },
  { id: 'green', label: 'Yeşil', hex: '#2E8B57', neutral: false, temperature: 'cool', hue: 145, family: 'green', lightness: 'medium' },
  { id: 'khaki', label: 'Haki', hex: '#7C7A4E', neutral: false, temperature: 'warm', hue: 75, family: 'green', lightness: 'medium' },
  { id: 'red', label: 'Kırmızı', hex: '#D7263D', neutral: false, temperature: 'warm', hue: 355, family: 'red', lightness: 'medium' },
  { id: 'burgundy', label: 'Bordo', hex: '#7A1F2B', neutral: false, temperature: 'warm', hue: 350, family: 'red', lightness: 'dark' },
  { id: 'pink', label: 'Pembe', hex: '#F4A6C1', neutral: false, temperature: 'warm', hue: 340, family: 'red', lightness: 'light' },
  { id: 'orange', label: 'Turuncu', hex: '#F28C28', neutral: false, temperature: 'warm', hue: 30, family: 'orange', lightness: 'medium' },
  { id: 'yellow', label: 'Sarı', hex: '#F5C518', neutral: false, temperature: 'warm', hue: 50, family: 'yellow', lightness: 'light' },
  { id: 'purple', label: 'Mor', hex: '#7B4FA0', neutral: false, temperature: 'cool', hue: 280, family: 'purple', lightness: 'medium' },
] as const satisfies readonly ClothingColor[];

export type ColorId = (typeof CLOTHING_COLORS)[number]['id'];

export function getColor(id: ColorId): ClothingColor {
  return CLOTHING_COLORS.find((c) => c.id === id) ?? CLOTHING_COLORS[0];
}

export function isColorId(value: string): value is ColorId {
  return CLOTHING_COLORS.some((c) => c.id === value);
}

import type { CategoryId } from '@/constants/categories';
import type { ColorId } from '@/constants/colors';
import type { ClothingItem } from '@/types/wardrobe';

export type HarmonyRuleId =
  | 'neutral'
  | 'monochrome'
  | 'tone-on-tone'
  | 'analogous'
  | 'complementary'
  | 'temperature'
  | 'clash'
  | 'busy';

export type HarmonyLevel = 'great' | 'good' | 'risky';

/** Non-color styling observations (value contrast, proportions, layering...). */
export type StyleInsightId =
  | 'color-echo'
  | 'framing-layer'
  | 'value-contrast-classic'
  | 'value-contrast-reverse'
  | 'long-line'
  | 'accent-small'
  | 'rule-60-30-10'
  | 'neutral-anchor'
  | 'texture'
  | 'three-colors';

/** Anything the app can explain in a learning sheet. */
export type LearningTopicId = HarmonyRuleId | StyleInsightId;

export type StyleInsight = {
  id: StyleInsightId;
  /** Colors the text talks about, in template order. */
  colors: ColorId[];
  /** Categories the text talks about (e.g. where the accent color sits). */
  categories: CategoryId[];
};

export type HarmonyResult = {
  /** 0–100 */
  score: number;
  level: HarmonyLevel;
  /** The rule that best explains the score. */
  rule: HarmonyRuleId;
  /** The colors the explanation talks about, in the order the text uses them. */
  colors: ColorId[];
};

export type ItemMatch = {
  item: ClothingItem;
  harmony: HarmonyResult;
};

export type Outfit = {
  /** Ordered: outerwear, top, bottom, shoes, accessory (those present). */
  items: ClothingItem[];
  harmony: HarmonyResult;
};

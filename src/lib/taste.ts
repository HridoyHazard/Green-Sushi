import { SPICE_CAPS, type DietaryTag } from "./constants";
import type { TasteProfile } from "./types";

export const DEFAULT_TASTE: TasteProfile = {
  spice: "",
  veganOnly: false,
  glutenFreeOnly: false,
  noRawFish: false,
};

export type TasteItem = {
  name: string;
  dietary: DietaryTag[];
  allergens: string[];
  spiceLevel: number;
};

export function isDefaultTaste(taste: TasteProfile | undefined | null): boolean {
  return (
    !taste ||
    (taste.spice === "" &&
      !taste.veganOnly &&
      !taste.glutenFreeOnly &&
      !taste.noRawFish)
  );
}

export function matchesTaste(item: TasteItem, taste: TasteProfile): boolean {
  if (isDefaultTaste(taste)) return true;
  if (taste.veganOnly && !item.dietary.includes("vegan")) return false;
  if (taste.glutenFreeOnly && !item.dietary.includes("gluten-free")) return false;
  if (taste.noRawFish && item.dietary.includes("raw-fish")) return false;
  if (taste.spice && item.spiceLevel > SPICE_CAPS[taste.spice]) return false;
  return true;
}

/** Names of basket items that clash with the profile, for checkout warnings. */
export function tasteConflicts(
  items: TasteItem[],
  taste: TasteProfile | undefined | null,
): string[] {
  if (!taste || isDefaultTaste(taste)) return [];
  const names: string[] = [];
  for (const item of items) {
    if (!matchesTaste(item, taste) && !names.includes(item.name)) {
      names.push(item.name);
    }
  }
  return names;
}

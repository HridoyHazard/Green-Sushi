import type { DietaryTag } from "./constants";

export type CustomMakiInput = {
  base: string;
  filling: string;
  sauce: string;
  extras: string[];
};

type MakiOption = {
  id: string;
  label: string;
  price: number;
  allergens: string[];
  dietary: DietaryTag[];
};

export const MAKI_BASE_PRICE = 750;

export const MAKI_BASES: MakiOption[] = [
  { id: "white-rice", label: "White sushi rice", price: 0, allergens: [], dietary: [] },
  { id: "brown-rice", label: "Brown sushi rice", price: 50, allergens: [], dietary: [] },
];

export const MAKI_FILLINGS: MakiOption[] = [
  {
    id: "salmon",
    label: "Salmon (raw)",
    price: 200,
    allergens: ["Fish"],
    dietary: ["raw-fish"],
  },
  {
    id: "tuna",
    label: "Tuna (raw)",
    price: 200,
    allergens: ["Fish"],
    dietary: ["raw-fish"],
  },
  {
    id: "tamago",
    label: "Tamago egg",
    price: 150,
    allergens: ["Eggs", "Soy"],
    dietary: ["vegetarian"],
  },
  {
    id: "shrimp",
    label: "Shrimp",
    price: 250,
    allergens: ["Crustaceans"],
    dietary: [],
  },
  {
    id: "tofu",
    label: "Tofu inari",
    price: 50,
    allergens: ["Soy"],
    dietary: ["vegan", "vegetarian"],
  },
  {
    id: "avocado",
    label: "Avocado",
    price: 0,
    allergens: [],
    dietary: ["vegan", "vegetarian", "gluten-free"],
  },
  {
    id: "cucumber",
    label: "Cucumber & sesame",
    price: 0,
    allergens: ["Sesame"],
    dietary: ["vegan", "vegetarian", "gluten-free"],
  },
];

export const MAKI_SAUCES: MakiOption[] = [
  { id: "tamari", label: "Tamari soy", price: 0, allergens: ["Soy"], dietary: [] },
  {
    id: "spicy-mayo",
    label: "Spicy mayo",
    price: 0,
    allergens: ["Eggs", "Soy"],
    dietary: [],
  },
  { id: "yuzu-kosho", label: "Yuzu kosho", price: 0, allergens: ["Soy"], dietary: [] },
  { id: "none", label: "No sauce", price: 0, allergens: [], dietary: [] },
];

export const MAKI_EXTRAS: MakiOption[] = [
  { id: "sesame", label: "Sesame", price: 0, allergens: ["Sesame"], dietary: [] },
  { id: "spring-onion", label: "Spring onion", price: 0, allergens: [], dietary: [] },
  { id: "pickled-ginger", label: "Pickled ginger", price: 25, allergens: [], dietary: [] },
  {
    id: "crispy-onion",
    label: "Crispy onion",
    price: 25,
    allergens: ["Cereals containing gluten"],
    dietary: [],
  },
];

function findOption(options: MakiOption[], id: string) {
  return options.find((option) => option.id === id);
}

export type CustomMakiSummary = {
  name: string;
  price: number;
  allergens: string[];
  dietary: DietaryTag[];
};

/**
 * Price + name + allergens for a custom maki, from the same tables the
 * client builder and the server both use. Null when any id is unknown —
 * the API rejects tampered payloads instead of guessing a price.
 */
export function customMakiSummary(
  input: CustomMakiInput,
): CustomMakiSummary | null {
  const base = findOption(MAKI_BASES, input.base);
  const filling = findOption(MAKI_FILLINGS, input.filling);
  const sauce = findOption(MAKI_SAUCES, input.sauce);
  if (!base || !filling || !sauce) return null;

  const extras: MakiOption[] = [];
  for (const extraId of input.extras ?? []) {
    const extra = findOption(MAKI_EXTRAS, extraId);
    if (!extra) return null;
    extras.push(extra);
  }

  const allergens = Array.from(
    new Set(
      [
        ...base.allergens,
        ...filling.allergens,
        ...sauce.allergens,
        ...extras.flatMap((extra) => extra.allergens),
      ],
    ),
  );

  const dietary = new Set<DietaryTag>(filling.dietary);
  if (
    allergens.includes("Eggs") ||
    allergens.includes("Fish") ||
    allergens.includes("Crustaceans")
  ) {
    dietary.delete("vegan");
    dietary.delete("vegetarian");
  }
  if (allergens.includes("Cereals containing gluten")) {
    dietary.delete("gluten-free");
  }

  const price =
    MAKI_BASE_PRICE +
    base.price +
    filling.price +
    sauce.price +
    extras.reduce((sum, extra) => sum + extra.price, 0);

  const name = `Build-your-own maki (${base.label}, ${filling.label}, ${sauce.label}${
    extras.length > 0 ? `, ${extras.map((extra) => extra.label).join(", ")}` : ""
  })`;

  return { name, price, allergens, dietary: Array.from(dietary) };
}

/** One-line build spec for kitchen/customer display. */
export function customMakiSpec(input: CustomMakiInput): string {
  const base = findOption(MAKI_BASES, input.base);
  const filling = findOption(MAKI_FILLINGS, input.filling);
  const sauce = findOption(MAKI_SAUCES, input.sauce);
  const parts = [base?.label, filling?.label, sauce?.label].filter(Boolean);
  for (const extraId of input.extras ?? []) {
    const extra = findOption(MAKI_EXTRAS, extraId);
    if (extra) parts.push(extra.label);
  }
  return parts.join(" · ");
}

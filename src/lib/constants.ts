export const SITE = {
  name: "Green Sushi",
  shortName: "Green Sushi",
  location: "Collection points across the UK",
  description:
    "Fresh nigiri, maki and plant-based sushi made to order. Plastic-free packaging, low-waste preparation, delivery or collection from points across the UK.",
} as const;

export const MENU_CATEGORY_VALUES = [
  "signature-rolls",
  "nigiri-sashimi",
  "plant-based",
  "sides",
  "bundles",
] as const;

export const MENU_CATEGORIES = [
  { value: "signature-rolls", label: "Signature rolls" },
  { value: "nigiri-sashimi", label: "Nigiri & sashimi" },
  { value: "plant-based", label: "Plant-based" },
  { value: "sides", label: "Sides & extras" },
  { value: "bundles", label: "Bundles" },
] as const satisfies readonly { value: MenuCategory; label: string }[];

export type MenuCategory = (typeof MENU_CATEGORY_VALUES)[number];

export const DIETARY_VALUES = [
  "vegan",
  "vegetarian",
  "gluten-free",
  "raw-fish",
] as const;

export const DIETARY_TAGS = [
  { value: "vegan", label: "Vegan" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "gluten-free", label: "Gluten-free" },
  { value: "raw-fish", label: "Contains raw fish" },
] as const satisfies readonly { value: DietaryTag; label: string }[];

export type DietaryTag = (typeof DIETARY_VALUES)[number];

export const SPICE_VALUES = ["mild", "medium", "hot"] as const;
export type SpicePreference = "" | (typeof SPICE_VALUES)[number];

/** Highest dish spiceLevel (0–3) each preference tolerates. */
export const SPICE_CAPS: Record<Exclude<SpicePreference, "">, number> = {
  mild: 1,
  medium: 2,
  hot: 3,
};

export const ALLERGENS = [
  "Cereals containing gluten",
  "Crustaceans",
  "Eggs",
  "Fish",
  "Molluscs",
  "Soy",
  "Sesame",
  "Mustard",
  "Sulphites",
] as const;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "out-for-delivery",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "New",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready",
  "out-for-delivery": "Out for delivery",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const INQUIRY_STATUSES = ["new", "read", "replied"] as const;
export type InquiryStatus = (typeof INQUIRY_STATUSES)[number];

export const INQUIRY_SUBJECTS = [
  "General question",
  "Order question",
  "Allergen question",
  "Catering or group order",
  "Feedback",
] as const;
export type InquirySubject = (typeof INQUIRY_SUBJECTS)[number];

export const FULFILMENT_LABELS = {
  delivery: "Local delivery",
  collection: "Collection",
} as const;

export const COLLECTION_POINT_VALUES = [
  "london",
  "birmingham",
  "manchester",
  "leeds",
  "bristol",
  "glasgow",
] as const;

export type CollectionPointId = (typeof COLLECTION_POINT_VALUES)[number];

export const COLLECTION_POINTS = [
  { id: "london", label: "London" },
  { id: "birmingham", label: "Birmingham" },
  { id: "manchester", label: "Manchester" },
  { id: "leeds", label: "Leeds" },
  { id: "bristol", label: "Bristol" },
  { id: "glasgow", label: "Glasgow" },
] as const satisfies readonly { id: CollectionPointId; label: string }[];

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export function collectionPointLabel(id: string | null | undefined): string {
  return COLLECTION_POINTS.find((point) => point.id === id)?.label ?? "";
}

export const COLLECTION_POINT_DETAILS: Record<
  CollectionPointId,
  { blurb: string; nearby: string }
> = {
  london: {
    blurb:
      "Our first collection point, serving central London lunchtimes and evenings. Order ahead and your box is cut, packed plastic-free and waiting by the counter.",
    nearby: "City workers, South Bank strollers and Zone 1 students.",
  },
  birmingham: {
    blurb:
      "A compact counter in Birmingham for students, office lunches and after-work boxes. Collection slots fill fast on Fridays — order ahead.",
    nearby: "City-centre offices, campuses and shoppers on a lunch break.",
  },
  manchester: {
    blurb:
      "Made for Manchester's student houses and studio flats: fast pickup, the same plastic-free packing, and a city roll you can only get here.",
    nearby: "Students, gig-goers and anyone crossing the city centre.",
  },
  leeds: {
    blurb:
      "Short walks, short queues. The Leeds point serves the city centre and university side of town with made-to-order boxes and the Leeds-only roll.",
    nearby: "University students and city-centre workers.",
  },
  bristol: {
    blurb:
      "Independent-minded Bristol gets a point with harbour-side pickup energy: order on the way home, collect without the plastic.",
    nearby: "Harbourside workers, students and weekend wanderers.",
  },
  glasgow: {
    blurb:
      "Our furthest-north point, serving Glasgow with the same small-batch menu and a roll made only for this city.",
    nearby: "City-centre students, office lunches and gig nights.",
  },
};

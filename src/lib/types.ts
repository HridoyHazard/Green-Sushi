import type {
  DietaryTag,
  InquiryStatus,
  InquirySubject,
  MenuCategory,
  OrderStatus,
  SpicePreference,
} from "./constants";

export type TasteProfile = {
  spice: SpicePreference;
  veganOnly: boolean;
  glutenFreeOnly: boolean;
  noRawFish: boolean;
};

export type StandingOrderItem = {
  menuItemId: string;
  quantity: number;
  customMaki?: import("./maki").CustomMakiInput;
};

export type StandingOrder = {
  active: boolean;
  weekday: number;
  time: string;
  collectionPointId: string;
  items: StandingOrderItem[];
};

export type MenuItemData = {
  id: string;
  name: string;
  slug: string;
  jpName: string;
  description: string;
  price: number;
  image: string;
  category: MenuCategory;
  dietary: DietaryTag[];
  allergens: string[];
  featured: boolean;
  available: boolean;
  spiceLevel: number;
  collectionPointId: string;
  dailySpecial: boolean;
  sortOrder: number;
};

export type TestimonialData = {
  id: string;
  name: string;
  location: string;
  dish: string;
  imageUrl: string;
  rating: number;
  quote: string;
  approved: boolean;
  featured: boolean;
  pilot: boolean;
  createdAt: string;
};

export type OrderItemData = {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  allergens?: string[];
  customMaki?: import("./maki").CustomMakiInput;
};

export type OrderData = {
  id: string;
  orderNumber: string;
  publicToken: string;
  customer: { name: string; email: string; phone: string };
  fulfilment: "delivery" | "collection";
  collectionPoint: string;
  address: string;
  postcode: string;
  requestedFor: string;
  items: OrderItemData[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  pointsRedeemed: number;
  total: number;
  status: OrderStatus;
  notes: string;
  packagingReturnedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type InquiryData = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: InquirySubject;
  message: string;
  status: InquiryStatus;
  createdAt: string;
};

export type SiteContentData = {
  announcement: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  email: string;
  phone: string;
  address: string;
  openingHours: string[];
  instagramUrl: string;
  facebookUrl: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  minimumOrder: number;
  studentCode: string;
  studentDiscount: number;
  deliveryNote: string;
};

export type AdminSession = {
  sub: string;
  email: string;
  name: string;
  role: "admin";
};

export type CustomerSession = {
  sub: string;
  email: string;
  name: string;
  role: "customer";
  ver: number;
};

export type CustomerProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  postcode: string;
  taste: TasteProfile;
  standingOrder: StandingOrder;
  greenPoints: number;
};

export type AccountOrderSummary = {
  id: string;
  orderNumber: string;
  publicToken: string;
  status: OrderStatus;
  fulfilment: "delivery" | "collection";
  collectionPoint: string;
  total: number;
  createdAt: string;
  items: {
    menuItemId: string;
    name: string;
    quantity: number;
    customMaki?: import("./maki").CustomMakiInput;
  }[];
};

export type ActionResult = {
  ok: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[]>;
};

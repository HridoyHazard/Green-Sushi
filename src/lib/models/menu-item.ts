import { model, models, Schema, type Model } from "mongoose";
import {
  DIETARY_TAGS,
  MENU_CATEGORIES,
  type DietaryTag,
  type MenuCategory,
} from "@/lib/constants";

export interface MenuItemDocument {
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
  createdAt: Date;
  updatedAt: Date;
}

const menuItemSchema = new Schema<MenuItemDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      index: true,
    },
    jpName: { type: String, default: "", trim: true, maxlength: 60 },
    description: { type: String, required: true, trim: true, maxlength: 320 },
    price: { type: Number, required: true, min: 100, max: 20_000 },
    image: { type: String, required: true, trim: true, maxlength: 500 },
    category: {
      type: String,
      required: true,
      enum: MENU_CATEGORIES.map((category) => category.value),
      index: true,
    },
    dietary: {
      type: [String],
      enum: DIETARY_TAGS.map((tag) => tag.value),
      default: [],
    },
    allergens: { type: [String], default: [] },
    featured: { type: Boolean, default: false, index: true },
    available: { type: Boolean, default: true, index: true },
    spiceLevel: { type: Number, default: 0, min: 0, max: 3 },
    collectionPointId: { type: String, default: "", trim: true, maxlength: 40 },
    dailySpecial: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

menuItemSchema.index({ category: 1, sortOrder: 1 });

export const MenuItem =
  (models.MenuItem as Model<MenuItemDocument> | undefined) ??
  model<MenuItemDocument>("MenuItem", menuItemSchema);

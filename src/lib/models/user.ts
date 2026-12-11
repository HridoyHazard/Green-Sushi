import { model, models, Schema, type Model } from "mongoose";
import type { StandingOrder, TasteProfile } from "@/lib/types";

export interface UserDocument {
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  address: string;
  postcode: string;
  taste: TasteProfile;
  standingOrder: StandingOrder;
  greenPoints: number;
  role: "admin" | "customer";
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

const tasteSchema = new Schema<TasteProfile>(
  {
    spice: {
      type: String,
      enum: ["", "mild", "medium", "hot"],
      default: "",
    },
    veganOnly: { type: Boolean, default: false },
    glutenFreeOnly: { type: Boolean, default: false },
    noRawFish: { type: Boolean, default: false },
  },
  { _id: false },
);

const standingItemSchema = new Schema(
  {
    menuItemId: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1, max: 20 },
    customMaki: {
      type: new Schema(
        {
          base: { type: String, required: true },
          filling: { type: String, required: true },
          sauce: { type: String, required: true },
          extras: { type: [String], default: [] },
        },
        { _id: false },
      ),
      required: false,
    },
  },
  { _id: false },
);

const standingOrderSchema = new Schema<StandingOrder>(
  {
    active: { type: Boolean, default: false },
    weekday: { type: Number, default: 4, min: 0, max: 6 },
    time: { type: String, default: "12:30", trim: true, maxlength: 5 },
    collectionPointId: { type: String, default: "", trim: true, maxlength: 40 },
    items: { type: [standingItemSchema], default: [] },
  },
  { _id: false },
);

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, default: "", trim: true, maxlength: 30 },
    address: { type: String, default: "", trim: true, maxlength: 240 },
    postcode: { type: String, default: "", trim: true, maxlength: 12 },
    taste: {
      type: tasteSchema,
      default: () => ({
        spice: "",
        veganOnly: false,
        glutenFreeOnly: false,
        noRawFish: false,
      }),
    },
    standingOrder: {
      type: standingOrderSchema,
      default: () => ({
        active: false,
        weekday: 4,
        time: "12:30",
        collectionPointId: "",
        items: [],
      }),
    },
    greenPoints: { type: Number, default: 0, min: 0 },
    role: { type: String, enum: ["admin", "customer"], default: "customer" },
    tokenVersion: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export const User =
  (models.User as Model<UserDocument> | undefined) ??
  model<UserDocument>("User", userSchema);

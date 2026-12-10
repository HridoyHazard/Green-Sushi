import { model, models, Schema, type Model } from "mongoose";

export interface UserDocument {
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  address: string;
  postcode: string;
  role: "admin" | "customer";
  tokenVersion: number;
  createdAt: Date;
  updatedAt: Date;
}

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
    role: { type: String, enum: ["admin", "customer"], default: "customer" },
    tokenVersion: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

export const User =
  (models.User as Model<UserDocument> | undefined) ??
  model<UserDocument>("User", userSchema);

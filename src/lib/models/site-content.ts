import { model, models, Schema, type Model } from "mongoose";

export interface SiteContentDocument {
  key: "main";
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
  createdAt: Date;
  updatedAt: Date;
}

const siteContentSchema = new Schema<SiteContentDocument>(
  {
    key: { type: String, default: "main", unique: true },
    announcement: { type: String, default: "", maxlength: 240 },
    heroEyebrow: { type: String, default: "", maxlength: 80 },
    heroTitle: { type: String, default: "", maxlength: 120 },
    heroSubtitle: { type: String, default: "", maxlength: 500 },
    email: { type: String, default: "", maxlength: 120 },
    phone: { type: String, default: "", maxlength: 30 },
    address: { type: String, default: "", maxlength: 240 },
    openingHours: { type: [String], default: [] },
    instagramUrl: { type: String, default: "" },
    facebookUrl: { type: String, default: "" },
    deliveryFee: { type: Number, default: 250, min: 0, max: 5000 },
    freeDeliveryThreshold: { type: Number, default: 3000, min: 0, max: 20000 },
    minimumOrder: { type: Number, default: 1200, min: 0, max: 20000 },
    studentCode: { type: String, default: "GREEN10", maxlength: 30 },
    studentDiscount: { type: Number, default: 10, min: 0, max: 50 },
    deliveryNote: { type: String, default: "", maxlength: 300 },
  },
  { timestamps: true },
);

export const SiteContent =
  (models.SiteContent as Model<SiteContentDocument> | undefined) ??
  model<SiteContentDocument>("SiteContent", siteContentSchema);

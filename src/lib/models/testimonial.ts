import { model, models, Schema, type Model } from "mongoose";

export interface TestimonialDocument {
  name: string;
  location: string;
  dish: string;
  imageUrl: string;
  email: string;
  rating: number;
  quote: string;
  approved: boolean;
  featured: boolean;
  pilot: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const testimonialSchema = new Schema<TestimonialDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    location: { type: String, default: "", trim: true, maxlength: 60 },
    dish: { type: String, default: "", trim: true, maxlength: 80 },
    imageUrl: { type: String, default: "", trim: true, maxlength: 500 },
    email: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    quote: { type: String, required: true, trim: true, minlength: 20, maxlength: 500 },
    approved: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false, index: true },
    pilot: { type: Boolean, default: false },
  },
  { timestamps: true },
);

testimonialSchema.index({ approved: 1, featured: 1, createdAt: -1 });

export const Testimonial =
  (models.Testimonial as Model<TestimonialDocument> | undefined) ??
  model<TestimonialDocument>("Testimonial", testimonialSchema);

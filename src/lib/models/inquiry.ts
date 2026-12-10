import { model, models, Schema, type Model } from "mongoose";
import {
  INQUIRY_STATUSES,
  INQUIRY_SUBJECTS,
  type InquiryStatus,
  type InquirySubject,
} from "@/lib/constants";

export interface InquiryDocument {
  name: string;
  email: string;
  phone: string;
  subject: InquirySubject;
  message: string;
  status: InquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<InquiryDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 120,
    },
    phone: { type: String, default: "", trim: true, maxlength: 30 },
    subject: { type: String, required: true, enum: INQUIRY_SUBJECTS },
    message: { type: String, required: true, trim: true, maxlength: 1200 },
    status: { type: String, enum: INQUIRY_STATUSES, default: "new", index: true },
  },
  { timestamps: true },
);

inquirySchema.index({ status: 1, createdAt: -1 });

export const Inquiry =
  (models.Inquiry as Model<InquiryDocument> | undefined) ??
  model<InquiryDocument>("Inquiry", inquirySchema);

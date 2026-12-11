import { model, models, Schema, type Model } from "mongoose";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/constants";
import type { CustomMakiInput } from "@/lib/maki";
import type { OrderItemData } from "@/lib/types";

export interface OrderDocument {
  orderNumber: string;
  publicToken: string;
  clientRequestId: string;
  customerId: string;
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
  discountCode: string;
  pointsRedeemed: number;
  pointsRefunded: boolean;
  total: number;
  status: OrderStatus;
  paymentMethod: "pay-in-person";
  notes: string;
  packagingReturnedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<OrderItemData>(
  {
    menuItemId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 20 },
    allergens: { type: [String], default: [] },
    customMaki: {
      type: new Schema<CustomMakiInput>(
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

const orderSchema = new Schema<OrderDocument>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    publicToken: { type: String, required: true, unique: true, index: true },
    clientRequestId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    customerId: { type: String, default: "", index: true },
    customer: {
      name: { type: String, required: true, trim: true, maxlength: 80 },
      email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        maxlength: 120,
      },
      phone: { type: String, required: true, trim: true, maxlength: 30 },
    },
    fulfilment: {
      type: String,
      required: true,
      enum: ["delivery", "collection"],
      index: true,
    },
    collectionPoint: { type: String, default: "", trim: true, maxlength: 40 },
    address: { type: String, default: "", maxlength: 240 },
    postcode: { type: String, default: "", maxlength: 12 },
    requestedFor: { type: String, default: "As soon as possible", maxlength: 100 },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    discount: { type: Number, required: true, min: 0 },
    discountCode: { type: String, default: "", maxlength: 30 },
    pointsRedeemed: { type: Number, default: 0, min: 0 },
    pointsRefunded: { type: Boolean, default: false },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending",
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ["pay-in-person"],
      default: "pay-in-person",
    },
    notes: { type: String, default: "", maxlength: 500 },
    packagingReturnedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ "customer.email": 1, createdAt: -1 });

export const Order =
  (models.Order as Model<OrderDocument> | undefined) ??
  model<OrderDocument>("Order", orderSchema);

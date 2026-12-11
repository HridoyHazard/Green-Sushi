import { z } from "zod";
import {
  COLLECTION_POINT_VALUES,
  DIETARY_VALUES,
  INQUIRY_STATUSES,
  INQUIRY_SUBJECTS,
  MENU_CATEGORY_VALUES,
  ORDER_STATUSES,
} from "./constants";

const poundToPence = (value: number) => Math.round(value * 100);
const phoneRegex = /^[0-9+()\s-]{7,25}$/;
const postcodeRegex = /^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/;
const imagePathRegex = /^\/images\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be under 72 characters"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address")
    .max(120),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (value) => value === "" || phoneRegex.test(value),
      "Enter a valid phone number",
    )
    .optional()
    .default(""),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(72, "Password must be under 72 characters"),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const registerFormSchema = registerSchema
  .extend({
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine(
      (value) => value === "" || phoneRegex.test(value),
      "Enter a valid phone number",
    ),
  address: z.string().trim().max(240),
  postcode: z
    .string()
    .trim()
    .max(12)
    .refine(
      (value) => value === "" || postcodeRegex.test(value),
      "Enter a valid UK postcode",
    ),
});

export const tasteProfileSchema = z.object({
  spice: z.enum(["", "mild", "medium", "hot"]),
  veganOnly: z.boolean(),
  glutenFreeOnly: z.boolean(),
  noRawFish: z.boolean(),
});

export type TasteProfileInput = z.infer<typeof tasteProfileSchema>;

export const standingOrderScheduleSchema = z.object({
  active: z.boolean(),
  weekday: z.coerce.number().int().min(0).max(6),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a time such as 12:30"),
  collectionPointId: z.enum(COLLECTION_POINT_VALUES, {
    message: "Choose a collection point",
  }),
  sourceOrderId: z.string().min(1),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "Use at least 8 characters")
      .max(72, "Password must be under 72 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    path: ["newPassword"],
    message: "Choose a password you have not used here",
  });

export const menuItemInputSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(80),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is too short")
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens"),
  jpName: z.string().trim().max(60).optional().default(""),
  description: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(320),
  price: z.coerce
    .number()
    .min(1, "Minimum £1")
    .max(200, "Maximum £200")
    .transform(poundToPence),
  image: z
    .string()
    .trim()
    .regex(imagePathRegex, "Use an image path such as /images/platter.jpg"),
  category: z.enum(MENU_CATEGORY_VALUES),
  dietary: z.array(z.enum(DIETARY_VALUES)),
  allergens: z.array(z.string().trim().min(1).max(60)),
  featured: z.boolean(),
  available: z.boolean(),
  spiceLevel: z.coerce.number().int().min(0).max(3).default(0),
  collectionPointId: z
    .string()
    .trim()
    .max(40)
    .refine(
      (value) =>
        value === "" ||
        COLLECTION_POINT_VALUES.includes(
          value as (typeof COLLECTION_POINT_VALUES)[number],
        ),
      "Choose a collection point or leave it available everywhere",
    )
    .default(""),
  dailySpecial: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const checkoutItemSchema = z.object({
  id: z.string().min(1),
  quantity: z.coerce.number().int().min(1).max(20),
  customMaki: z
    .object({
      base: z.string().trim().min(1).max(40),
      filling: z.string().trim().min(1).max(40),
      sauce: z.string().trim().min(1).max(40),
      extras: z.array(z.string().trim().min(1).max(40)).max(4).default([]),
    })
    .optional(),
});

const checkoutFields = {
  customer: z.object({
    name: z.string().trim().min(2, "Enter your name").max(80),
    email: z.string().trim().email("Enter a valid email address"),
    phone: z.string().trim().regex(phoneRegex, "Enter a valid phone number"),
  }),
  fulfilment: z.enum(["delivery", "collection"]),
  collectionPoint: z.string().trim().max(40).optional().default(""),
  address: z.string().trim().max(240).optional().default(""),
  postcode: z.string().trim().max(12).optional().default(""),
  requestedFor: z
    .string()
    .trim()
    .max(100)
    .optional()
    .default("As soon as possible"),
  notes: z.string().trim().max(500).optional().default(""),
  discountCode: z.string().trim().max(30).optional().default(""),
  redeemPoints: z.boolean().optional().default(false),
  allergenAck: z
    .boolean()
    .refine((value) => value, "Confirm you have checked the allergen information"),
};

type CheckoutAddressData = {
  fulfilment: "delivery" | "collection";
  collectionPoint: string;
  address: string;
  postcode: string;
};

function checkoutAddressIssues(
  data: CheckoutAddressData,
  ctx: z.RefinementCtx,
) {
  if (data.fulfilment === "collection") {
    if (
      !COLLECTION_POINT_VALUES.includes(
        data.collectionPoint as (typeof COLLECTION_POINT_VALUES)[number],
      )
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Choose a collection point",
        path: ["collectionPoint"],
      });
    }
    return;
  }
  if (data.fulfilment === "delivery") {
    if (data.address.length < 8) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a delivery address",
        path: ["address"],
      });
    }
    if (!postcodeRegex.test(data.postcode)) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a valid UK postcode",
        path: ["postcode"],
      });
    }
  }
}

export const checkoutFormSchema = z
  .object(checkoutFields)
  .superRefine(checkoutAddressIssues);

export const checkoutSchema = z
  .object({
    ...checkoutFields,
    items: z.array(checkoutItemSchema).min(1, "Your basket is empty").max(30),
    clientRequestId: z.string().uuid(),
  })
  .superRefine((data, ctx) => {
    checkoutAddressIssues(data, ctx);
    if (data.items.reduce((sum, item) => sum + item.quantity, 0) > 60) {
      ctx.addIssue({
        code: "custom",
        message: "Maximum 60 items per order",
        path: ["items"],
      });
    }
  });

export const inquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((value) => value === "" || phoneRegex.test(value), "Enter a valid phone number")
    .optional()
    .default(""),
  subject: z.enum(INQUIRY_SUBJECTS),
  message: z
    .string()
    .trim()
    .min(10, "Please add a little more detail")
    .max(1200, "Please keep it under 1,200 characters"),
  company: z.string().max(0, "Spam detected").optional().default(""),
});

export const testimonialSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60),
  location: z.string().trim().max(60).optional().default(""),
  dish: z.string().trim().max(80).optional().default(""),
  imageUrl: z
    .union([
      z.literal(""),
      z
        .string()
        .trim()
        .max(500)
        .url("Paste a full https:// photo link")
        .refine(
          (value) => value.startsWith("https://"),
          "Photo links must start with https://",
        ),
    ])
    .optional()
    .default(""),
  email: z
    .union([z.literal(""), z.string().trim().email("Enter a valid email address")])
    .optional()
    .default(""),
  rating: z.number().int().min(1).max(5),
  quote: z
    .string()
    .trim()
    .min(20, "Please write at least 20 characters")
    .max(500, "Please keep it under 500 characters"),
  company: z.string().max(0, "Spam detected").optional().default(""),
});

export const siteContentFormSchema = z.object({
  announcement: z.string().trim().max(240),
  heroEyebrow: z.string().trim().max(80),
  heroTitle: z.string().trim().min(4).max(120),
  heroSubtitle: z.string().trim().min(20).max(500),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().max(30),
  address: z.string().trim().max(240),
  openingHours: z.array(z.string().trim().max(100)).min(1).max(7),
  instagramUrl: z.union([z.literal(""), z.string().trim().url()]),
  facebookUrl: z.union([z.literal(""), z.string().trim().url()]),
  deliveryFee: z.coerce.number().min(0).max(50),
  freeDeliveryThreshold: z.coerce.number().min(0).max(200),
  minimumOrder: z.coerce.number().min(0).max(200),
  studentCode: z.string().trim().min(3).max(30),
  studentDiscount: z.coerce.number().int().min(0).max(50),
  deliveryNote: z.string().trim().max(300),
});

export const orderStatusSchema = z.enum(ORDER_STATUSES);

export const inquiryStatusSchema = z.enum(INQUIRY_STATUSES);

export function fieldErrors(error: z.ZodError) {
  const errors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return errors;
}

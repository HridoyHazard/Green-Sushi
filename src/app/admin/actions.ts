"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import mongoose from "mongoose";
import {
  requireAdminAction,
  SESSION_COOKIE,
  sessionCookieOptions,
} from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { MenuItem } from "@/lib/models/menu-item";
import { Order } from "@/lib/models/order";
import { Inquiry } from "@/lib/models/inquiry";
import { Testimonial } from "@/lib/models/testimonial";
import { SiteContent } from "@/lib/models/site-content";
import {
  fieldErrors,
  inquiryStatusSchema,
  menuItemInputSchema,
  orderStatusSchema,
  siteContentFormSchema,
} from "@/lib/validation";
import { DEFAULT_CONTENT } from "@/lib/defaults";
import { awardReturnPoints, refundPointsForCancelledOrder } from "@/lib/points";

export type FormState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
} | null;

function text(formData: FormData, key: string, fallback = "") {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : fallback;
}

function ids(formData: FormData, key: string) {
  return formData
    .getAll(key)
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);
}

export async function logoutAction() {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions(),
    maxAge: 0,
  });
  redirect("/admin/login");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdminAction();
  const id = text(formData, "id");
  const parsed = orderStatusSchema.safeParse(text(formData, "status"));

  if (!parsed.success || !mongoose.isValidObjectId(id)) {
    throw new Error("Invalid order update");
  }

  await connectDB();
  const previous = await Order.findById(id).select("status").lean();
  await Order.updateOne({ _id: id }, { $set: { status: parsed.data } });
  if (previous) {
    await refundPointsForCancelledOrder(
      id,
      previous.status,
      parsed.data,
    );
  }
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

export async function setPackagingReturnedAction(formData: FormData) {
  await requireAdminAction();
  const id = text(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  // shortcut: one-way mark (no undo) until staff actually need one.
  // Awards the customer Green Points on the first log only.
  await awardReturnPoints(id);
  revalidatePath("/admin/orders");
  revalidatePath("/sustainability");
}

export async function updateInquiryStatusAction(formData: FormData) {
  await requireAdminAction();
  const id = text(formData, "id");
  const parsed = inquiryStatusSchema.safeParse(text(formData, "status"));

  if (!parsed.success || !mongoose.isValidObjectId(id)) {
    throw new Error("Invalid inquiry update");
  }

  await connectDB();
  await Inquiry.updateOne({ _id: id }, { $set: { status: parsed.data } });
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin");
}

export async function deleteInquiryAction(formData: FormData) {
  await requireAdminAction();
  const id = text(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  await Inquiry.deleteOne({ _id: id });
  revalidatePath("/admin/inquiries");
}

export async function toggleMenuItemAction(formData: FormData) {
  await requireAdminAction();
  const id = text(formData, "id");
  const available = text(formData, "available") === "true";
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  await MenuItem.updateOne({ _id: id }, { $set: { available } });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  revalidatePath("/");
}

export async function deleteMenuItemAction(formData: FormData) {
  await requireAdminAction();
  const id = text(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  await MenuItem.deleteOne({ _id: id });
  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  revalidatePath("/");
  revalidatePath("/allergens");
}

export async function saveMenuItemAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdminAction();
  const id = text(formData, "id");

  const payload = {
    name: text(formData, "name"),
    slug: text(formData, "slug").toLowerCase(),
    jpName: text(formData, "jpName"),
    description: text(formData, "description"),
    price: text(formData, "price"),
    image: text(formData, "image"),
    category: text(formData, "category"),
    dietary: ids(formData, "dietary"),
    allergens: ids(formData, "allergens"),
    featured: formData.get("featured") === "on",
    available: formData.get("available") === "on",
    spiceLevel: text(formData, "spiceLevel", "0"),
    dailySpecial: formData.get("dailySpecial") === "on",
    collectionPointId: text(formData, "collectionPointId"),
    sortOrder: text(formData, "sortOrder", "0"),
  };

  const parsed = menuItemInputSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some details need attention.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  if (id && !mongoose.isValidObjectId(id)) {
    return { ok: false, error: "That menu item no longer exists." };
  }

  await connectDB();

  try {
    if (id) {
      await MenuItem.updateOne({ _id: id }, { $set: parsed.data });
    } else {
      await MenuItem.create(parsed.data);
    }
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return {
        ok: false,
        error: "That slug is already used by another dish.",
        fieldErrors: { slug: ["Slug already in use"] },
      };
    }
    console.error("Saving menu item failed:", error);
    return { ok: false, error: "Could not save the dish. Try again." };
  }

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
  revalidatePath("/");
  revalidatePath("/allergens");
  redirect("/admin/menu?saved=1");
}

export async function setTestimonialApprovalAction(formData: FormData) {
  await requireAdminAction();
  const id = text(formData, "id");
  const approved = text(formData, "approved") === "true";
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  await Testimonial.updateOne({ _id: id }, { $set: { approved } });
  revalidatePath("/admin/testimonials");
  revalidatePath("/testimonials");
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function setTestimonialFeaturedAction(formData: FormData) {
  await requireAdminAction();
  const id = text(formData, "id");
  const featured = text(formData, "featured") === "true";
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  await Testimonial.updateOne({ _id: id }, { $set: { featured } });
  revalidatePath("/admin/testimonials");
  revalidatePath("/testimonials");
  revalidatePath("/");
}

export async function deleteTestimonialAction(formData: FormData) {
  await requireAdminAction();
  const id = text(formData, "id");
  if (!mongoose.isValidObjectId(id)) return;

  await connectDB();
  await Testimonial.deleteOne({ _id: id });
  revalidatePath("/admin/testimonials");
  revalidatePath("/testimonials");
  revalidatePath("/");
}

export async function saveSiteContentAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdminAction();

  const payload = {
    announcement: text(formData, "announcement"),
    heroEyebrow: text(formData, "heroEyebrow"),
    heroTitle: text(formData, "heroTitle"),
    heroSubtitle: text(formData, "heroSubtitle"),
    email: text(formData, "email"),
    phone: text(formData, "phone"),
    address: text(formData, "address"),
    openingHours: text(formData, "openingHours")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
    instagramUrl: text(formData, "instagramUrl"),
    facebookUrl: text(formData, "facebookUrl"),
    deliveryFee: text(formData, "deliveryFee"),
    freeDeliveryThreshold: text(formData, "freeDeliveryThreshold"),
    minimumOrder: text(formData, "minimumOrder"),
    studentCode: text(formData, "studentCode"),
    studentDiscount: text(formData, "studentDiscount"),
    deliveryNote: text(formData, "deliveryNote"),
  };

  const parsed = siteContentFormSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some settings need attention.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const data = {
    ...parsed.data,
    deliveryFee: Math.round(parsed.data.deliveryFee * 100),
    freeDeliveryThreshold: Math.round(parsed.data.freeDeliveryThreshold * 100),
    minimumOrder: Math.round(parsed.data.minimumOrder * 100),
  };

  await connectDB();
  await SiteContent.updateOne(
    { key: "main" },
    { $set: { key: "main", ...DEFAULT_CONTENT, ...data } },
    { upsert: true },
  );

  revalidatePath("/", "layout");
  redirect("/admin/content?saved=1");
}

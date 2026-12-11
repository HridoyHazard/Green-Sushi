"use server";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createCustomerToken,
  CUSTOMER_COOKIE,
  customerCookieOptions,
  requireCustomerAction,
} from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/order";
import { User } from "@/lib/models/user";
import {
  fieldErrors,
  passwordChangeSchema,
  profileSchema,
  standingOrderScheduleSchema,
  tasteProfileSchema,
} from "@/lib/validation";

export type AccountFormState = {
  ok: boolean;
  error?: string;
  message?: string;
  fieldErrors?: Record<string, string[]>;
} | null;

function text(formData: FormData, key: string, fallback = "") {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : fallback;
}

export async function updateProfileAction(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const session = await requireCustomerAction();

  const parsed = profileSchema.safeParse({
    name: text(formData, "name"),
    phone: text(formData, "phone"),
    address: text(formData, "address"),
    postcode: text(formData, "postcode").toUpperCase(),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  await connectDB();
  await User.updateOne(
    { _id: session.sub, role: "customer" },
    { $set: parsed.data },
  );
  revalidatePath("/account");
  return { ok: true, message: "Profile saved." };
}

export async function updateTasteAction(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const session = await requireCustomerAction();

  const parsed = tasteProfileSchema.safeParse({
    spice: text(formData, "spice"),
    veganOnly: formData.get("veganOnly") === "on",
    glutenFreeOnly: formData.get("glutenFreeOnly") === "on",
    noRawFish: formData.get("noRawFish") === "on",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  await connectDB();
  await User.updateOne(
    { _id: session.sub, role: "customer" },
    { $set: { taste: parsed.data } },
  );
  revalidatePath("/account");
  revalidatePath("/menu");
  revalidatePath("/");
  return { ok: true, message: "Taste profile saved." };
}

export async function saveStandingOrderAction(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const session = await requireCustomerAction();

  const parsed = standingOrderScheduleSchema.safeParse({
    active: formData.get("active") === "on",
    weekday: text(formData, "weekday", "4"),
    time: text(formData, "time", "12:30"),
    collectionPointId: text(formData, "collectionPointId"),
    sourceOrderId: text(formData, "sourceOrderId"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  if (!mongoose.isValidObjectId(parsed.data.sourceOrderId)) {
    return { ok: false, error: "Pick a recent order to base it on first." };
  }

  await connectDB();
  const source = await Order.findOne({
    _id: parsed.data.sourceOrderId,
    customerId: session.sub,
  })
    .select("items")
    .lean();
  if (!source || source.items.length === 0) {
    return { ok: false, error: "That order could not be used as the standing box." };
  }

  await User.updateOne(
    { _id: session.sub, role: "customer" },
    {
      $set: {
        standingOrder: {
          active: parsed.data.active,
          weekday: parsed.data.weekday,
          time: parsed.data.time,
          collectionPointId: parsed.data.collectionPointId,
          items: source.items.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            customMaki: item.customMaki
              ? {
                  base: item.customMaki.base,
                  filling: item.customMaki.filling,
                  sauce: item.customMaki.sauce,
                  extras: item.customMaki.extras ?? [],
                }
              : undefined,
          })),
        },
      },
    },
  );
  revalidatePath("/account");
  return {
    ok: true,
    message: parsed.data.active
      ? "Standing order saved. Each week it arms checkout for one tap."
      : "Standing order paused.",
  };
}

export async function changePasswordAction(
  _previous: AccountFormState,
  formData: FormData,
): Promise<AccountFormState> {
  const session = await requireCustomerAction();

  const parsed = passwordChangeSchema.safeParse({
    currentPassword: text(formData, "currentPassword"),
    newPassword: text(formData, "newPassword"),
    confirmPassword: text(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  try {
    await connectDB();
    const user = await User.findById(session.sub)
      .select("+passwordHash")
      .lean();

    if (!user) {
      return { ok: false, error: "Your account could not be found." };
    }

    const matches = await bcrypt.compare(
      parsed.data.currentPassword,
      user.passwordHash,
    );
    if (!matches) {
      return {
        ok: false,
        error: "Your current password is not correct.",
        fieldErrors: { currentPassword: ["Current password is not correct"] },
      };
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    const updated = await User.findByIdAndUpdate(
      session.sub,
      { $set: { passwordHash }, $inc: { tokenVersion: 1 } },
      { returnDocument: "after" },
    ).lean();

    const token = await createCustomerToken({
      sub: session.sub,
      email: session.email,
      name: updated?.name ?? session.name,
      ver: updated?.tokenVersion ?? session.ver + 1,
    });
    (await cookies()).set(CUSTOMER_COOKIE, token, customerCookieOptions());

    revalidatePath("/account");
    return {
      ok: true,
      message: "Password updated. Other devices have been signed out.",
    };
  } catch (error) {
    console.error("Password change failed:", error);
    return { ok: false, error: "Could not update your password. Try again." };
  }
}

export async function logoutCustomerAction() {
  (await cookies()).set(CUSTOMER_COOKIE, "", {
    ...customerCookieOptions(),
    maxAge: 0,
  });
  redirect("/");
}

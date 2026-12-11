import { randomBytes, randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { getCurrentCustomerSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getRequestIp, isSameOrigin, jsonResponse } from "@/lib/api";
import { getSiteContent } from "@/lib/data";
import { MenuItem, type MenuItemDocument } from "@/lib/models/menu-item";
import { Order } from "@/lib/models/order";
import { User } from "@/lib/models/user";
import { customMakiSummary } from "@/lib/maki";
import { rateLimit } from "@/lib/rate-limit";
import { checkoutSchema, fieldErrors } from "@/lib/validation";
import type { OrderItemData } from "@/lib/types";

export const runtime = "nodejs";

function generateOrderNumber() {
  return `GS-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request blocked." }, 403);
  }

  const limit = rateLimit({
    key: `order:${getRequestIp(request)}`,
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (!limit.success) {
    return jsonResponse(
      { error: "Too many attempts. Please wait a few minutes and try again." },
      429,
    );
  }

  // Ordering is account-only: a current customer session is required, so a
  // signed-out or stale (password-changed) cookie can never create an order.
  const session = await getCurrentCustomerSession();
  if (!session) {
    return jsonResponse({ error: "Please sign in to place an order." }, 401);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = checkoutSchema.safeParse(payload);
  if (!parsed.success) {
    return jsonResponse(
      {
        error: "Please check the highlighted fields.",
        fieldErrors: fieldErrors(parsed.error),
      },
      422,
    );
  }

  const data = parsed.data;

  try {
    await connectDB();
    const content = await getSiteContent();

    const existing = await Order.findOne({
      clientRequestId: data.clientRequestId,
      customerId: session.sub,
    }).lean();
    if (existing) {
      return jsonResponse({
        ok: true,
        token: existing.publicToken,
        orderNumber: existing.orderNumber,
        duplicate: true,
      });
    }

    const customLines = data.items.filter((line) => line.customMaki);
    const quantityById = new Map<string, number>();
    for (const line of data.items.filter((item) => !item.customMaki)) {
      quantityById.set(
        line.id,
        Math.min(20, (quantityById.get(line.id) ?? 0) + line.quantity),
      );
    }

    const validIds = [...quantityById.keys()].filter((id) =>
      mongoose.isValidObjectId(id),
    );
    if (validIds.length !== quantityById.size) {
      return jsonResponse(
        { error: "One of the dishes is no longer available. Refresh the menu." },
        409,
      );
    }

    const menuDocs = await MenuItem.find({
      _id: { $in: validIds },
      available: true,
    }).lean();

    if (menuDocs.length !== validIds.length) {
      return jsonResponse(
        { error: "One of the dishes has just sold out. Refresh the menu." },
        409,
      );
    }

    const items: OrderItemData[] = (menuDocs as unknown as (MenuItemDocument & {
      _id: mongoose.Types.ObjectId;
    })[]).map((doc) => ({
      menuItemId: doc._id.toString(),
      name: doc.name,
      price: doc.price,
      quantity: quantityById.get(doc._id.toString()) ?? 1,
    }));

    // Build-your-own maki lines are repriced from the shared option tables;
    // unknown option ids are rejected, never guessed.
    for (const line of customLines) {
      const summary = customMakiSummary(line.customMaki!);
      if (!summary) {
        return jsonResponse(
          {
            error: "That maki combination is not on offer.",
            fieldErrors: {
              items: ["One of the build-your-own choices is not recognised"],
            },
          },
          422,
        );
      }
      items.push({
        menuItemId: "custom-maki",
        name: summary.name,
        price: summary.price,
        quantity: line.quantity,
        allergens: summary.allergens,
        customMaki: line.customMaki,
      });
    }

    // City rolls only travel to their own collection point.
    for (const doc of menuDocs) {
      const pointId = (doc as unknown as { collectionPointId?: string })
        .collectionPointId;
      if (
        pointId &&
        !(
          data.fulfilment === "collection" &&
          data.collectionPoint === pointId
        )
      ) {
        return jsonResponse(
          {
            error: `${doc.name} is only available for collection at its own point.`,
            fieldErrors: {
              items: [
                `${doc.name} can only be collected from its home point — choose that point or remove it.`,
              ],
            },
          },
          422,
        );
      }
    }

    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    if (data.fulfilment === "delivery" && subtotal < content.minimumOrder) {
      return jsonResponse(
        {
          error: `Delivery orders start at £${(content.minimumOrder / 100).toFixed(2)}. Add a little more or choose collection.`,
        },
        400,
      );
    }

    const deliveryFee =
      data.fulfilment === "delivery"
        ? subtotal >= content.freeDeliveryThreshold
          ? 0
          : content.deliveryFee
        : 0;

    const code = data.discountCode.trim().toUpperCase();
    const validStudentCode =
      content.studentCode.trim().toUpperCase() === code && code.length > 0;
    const discount = validStudentCode
      ? Math.round((subtotal * content.studentDiscount) / 100)
      : 0;

    if (code && !validStudentCode) {
      return jsonResponse(
        { error: "That discount code is not valid.", fieldErrors: { discountCode: ["Code not recognised"] } },
        400,
      );
    }

    // Green Points: 1 point = 1p, capped at the food subtotal after the
    // student discount. Deducted atomically below, refunded on failure.
    let pointsRedeemed = 0;
    if (data.redeemPoints) {
      const user = await User.findById(session.sub)
        .select("greenPoints")
        .lean();
      const balance = user?.greenPoints ?? 0;
      if (balance <= 0) {
        return jsonResponse(
          {
            error: "You have no Green Points to use yet.",
            fieldErrors: { redeemPoints: ["No points available"] },
          },
          422,
        );
      }
      pointsRedeemed = Math.min(
        balance,
        Math.max(0, subtotal - discount),
      );
    }

    const total = Math.max(
      0,
      subtotal + deliveryFee - discount - pointsRedeemed,
    );

    const baseOrder = {
      publicToken: randomUUID(),
      clientRequestId: data.clientRequestId,
      customerId: session.sub,
      customer: data.customer,
      fulfilment: data.fulfilment,
      collectionPoint:
        data.fulfilment === "collection" ? data.collectionPoint : "",
      address: data.fulfilment === "delivery" ? data.address : "",
      postcode: data.fulfilment === "delivery" ? data.postcode.toUpperCase() : "",
      requestedFor: data.requestedFor || "As soon as possible",
      items,
      subtotal,
      deliveryFee,
      discount,
      discountCode: validStudentCode ? content.studentCode : "",
      pointsRedeemed,
      total,
      status: "pending" as const,
      paymentMethod: "pay-in-person" as const,
      notes: data.notes,
    };

    let deducted = false;
    if (pointsRedeemed > 0) {
      const deductedUser = await User.findOneAndUpdate(
        { _id: session.sub, greenPoints: { $gte: pointsRedeemed } },
        { $inc: { greenPoints: -pointsRedeemed } },
        { returnDocument: "after" },
      );
      if (!deductedUser) {
        // A concurrent retry may have created the order already; honour it
        // instead of failing on points that order already spent.
        const raced = await Order.findOne({
          clientRequestId: data.clientRequestId,
          customerId: session.sub,
        }).lean();
        if (raced) {
          return jsonResponse({
            ok: true,
            token: raced.publicToken,
            orderNumber: raced.orderNumber,
            duplicate: true,
          });
        }
        return jsonResponse(
          {
            error: "Those Green Points are no longer available.",
            fieldErrors: { redeemPoints: ["Points already used"] },
          },
          422,
        );
      }
      deducted = true;
    }
    const refundPoints = async () => {
      if (deducted) {
        await User.updateOne(
          { _id: session.sub },
          { $inc: { greenPoints: pointsRedeemed } },
        );
        deducted = false;
      }
    };

    try {
      for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const order = await Order.create({
          ...baseOrder,
          orderNumber: generateOrderNumber(),
        });
        return jsonResponse(
          {
            ok: true,
            token: order.publicToken,
            orderNumber: order.orderNumber,
          },
          201,
        );
      } catch (error) {
        if (
          error instanceof Error &&
          "code" in error &&
          (error as { code?: number }).code === 11000
        ) {
          const duplicate = await Order.findOne({
            clientRequestId: data.clientRequestId,
            customerId: session.sub,
          }).lean();
          if (duplicate) {
            await refundPoints();
            return jsonResponse({
              ok: true,
              token: duplicate.publicToken,
              orderNumber: duplicate.orderNumber,
              duplicate: true,
            });
          }
          continue;
        }
        throw error;
      }
      }
    } catch (error) {
      await refundPoints();
      throw error;
    }

    await refundPoints();
    return jsonResponse(
      { error: "The kitchen could not create that order. Please try again." },
      503,
    );
  } catch (error) {
    console.error("Order creation failed:", error);
    return jsonResponse(
      { error: "Something went wrong creating your order. Please try again." },
      500,
    );
  }
}

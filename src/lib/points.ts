import { connectDB } from "./db";
import { Order } from "./models/order";
import { User } from "./models/user";

/** Points (1 point = 1p) earned when a box's packaging comes back. */
export const RETURN_POINTS = 10;

/**
 * Log a packaging return and award the ordering customer their points.
 * One-way and idempotent: only the null → set transition awards.
 * Returns true when this call logged the return.
 */
export async function awardReturnPoints(orderId: string): Promise<boolean> {
  await connectDB();
  const order = await Order.findOneAndUpdate(
    {
      _id: orderId,
      packagingReturnedAt: null,
      status: { $ne: "cancelled" },
    },
    { $set: { packagingReturnedAt: new Date() } },
    { returnDocument: "after" },
  ).lean();
  if (!order) return false;
  if (order.customerId) {
    await User.updateOne(
      { _id: order.customerId },
      { $inc: { greenPoints: RETURN_POINTS } },
    );
  }
  return true;
}

/**
 * Refund an order's redeemed points when the kitchen cancels it.
 * Claim-first via the pointsRefunded flag, so repeated cancels (or a
 * cancel → restore → cancel cycle) never pay out twice.
 */
export async function refundPointsForCancelledOrder(
  orderId: string,
  previousStatus: string,
  nextStatus: string,
): Promise<boolean> {
  if (nextStatus !== "cancelled" || previousStatus === "cancelled") {
    return false;
  }
  await connectDB();
  const order = await Order.findOneAndUpdate(
    {
      _id: orderId,
      pointsRedeemed: { $gt: 0 },
      pointsRefunded: { $ne: true },
    },
    { $set: { pointsRefunded: true } },
    { returnDocument: "after" },
  ).lean();
  if (!order || !order.customerId) return false;
  await User.updateOne(
    { _id: order.customerId },
    { $inc: { greenPoints: order.pointsRedeemed } },
  );
  return true;
}

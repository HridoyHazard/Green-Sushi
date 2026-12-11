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
    { new: true },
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

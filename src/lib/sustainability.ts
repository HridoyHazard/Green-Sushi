export type SustainabilityOrder = {
  status: string;
  fulfilment: string;
  packagingReturnedAt?: Date | string | null;
};

export type SustainabilityStats = {
  /** Non-cancelled orders; each order ships as one plastic-free box. */
  boxesServed: number;
  collectionOrders: number;
  deliveryOrders: number;
  /** Share of served orders collected in person (0–100). */
  collectionShare: number;
  packagingReturned: number;
  packagingReturnShare: number;
};

const share = (part: number, total: number) =>
  total === 0 ? 0 : Math.round((part / total) * 100);

export function summarizeSustainability(
  orders: readonly SustainabilityOrder[],
): SustainabilityStats {
  const served = orders.filter((order) => order.status !== "cancelled");
  const collectionOrders = served.filter(
    (order) => order.fulfilment === "collection",
  ).length;
  const packagingReturned = served.filter(
    (order) => Boolean(order.packagingReturnedAt),
  ).length;

  return {
    boxesServed: served.length,
    collectionOrders,
    deliveryOrders: served.length - collectionOrders,
    collectionShare: share(collectionOrders, served.length),
    packagingReturned,
    packagingReturnShare: share(packagingReturned, served.length),
  };
}

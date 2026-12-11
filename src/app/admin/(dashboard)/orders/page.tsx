import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  collectionPointLabel,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/lib/constants";
import { customMakiSpec } from "@/lib/maki";
import { getOrders, getOrderStatusCounts } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/utils";
import {
  setPackagingReturnedAction,
  updateOrderStatusAction,
} from "@/app/admin/actions";

export const metadata: Metadata = {
  title: "Orders",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 12;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const status =
    params.status && ORDER_STATUSES.includes(params.status as OrderStatus)
      ? params.status
      : "all";
  const page = Math.max(1, Number(params.page) || 1);

  const [{ orders, total, pages }, counts] = await Promise.all([
    getOrders({ query, status, page, limit: PAGE_SIZE }),
    getOrderStatusCounts(),
  ]);

  const tabItems = [
    { value: "all", label: "All", count: Object.values(counts).reduce((a, b) => a + b, 0) },
    ...ORDER_STATUSES.map((value) => ({
      value,
      label: ORDER_STATUS_LABELS[value],
      count: counts[value] ?? 0,
    })),
  ];

  const pageHref = (target: number) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (status !== "all") search.set("status", status);
    if (target > 1) search.set("page", String(target));
    const suffix = search.toString();
    return `/admin/orders${suffix ? `?${suffix}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-moss">
          Orders
        </p>
        <h1 className="mt-1.5 font-display text-4xl tracking-[-0.04em]">
          The pass.
        </h1>
        <p className="mt-1 text-sm text-sumi/50">
          {total} order{total === 1 ? "" : "s"} matching this view. Update the
          status as the kitchen works through them.
        </p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {tabItems.map((tab) => (
          <Link
            key={tab.value}
            href={`/admin/orders${tab.value === "all" ? "" : `?status=${tab.value}`}`}
            className={
              status === tab.value
                ? "inline-flex shrink-0 items-center gap-2 rounded-full bg-forest px-3.5 py-2 text-xs font-bold text-rice"
                : "inline-flex shrink-0 items-center gap-2 rounded-full bg-rice px-3.5 py-2 text-xs font-semibold text-sumi/55 ring-1 ring-sumi/10 transition hover:text-sumi"
            }
          >
            {tab.label}
            <span className="text-[9px] tabular-nums opacity-60">{tab.count}</span>
          </Link>
        ))}
      </div>

      <form
        action="/admin/orders"
        method="get"
        className="flex flex-col gap-2 rounded-2xl border border-sumi/10 bg-rice p-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-sumi/35"
            aria-hidden="true"
          />
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <Input
            id="order-search"
            name="q"
            defaultValue={query}
            placeholder="Order number, name, email or phone"
            className="h-10 pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select name="status" defaultValue={status} className="h-10 sm:w-44">
            {tabItems.map((tab) => (
              <option key={tab.value} value={tab.value}>
                {tab.label}
              </option>
            ))}
          </Select>
          <Button type="submit" className="h-10 shrink-0 px-4">
            Filter
          </Button>
          {query || status !== "all" ? (
            <Link
              href="/admin/orders"
              className="flex h-10 shrink-0 items-center rounded-full px-3 text-xs font-semibold text-sumi/50 hover:text-sumi"
            >
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sumi/15 bg-rice px-6 py-16 text-center">
          <p className="font-display text-2xl">Nothing in this view.</p>
          <p className="mt-1 text-sm text-sumi/45">
            {query || status !== "all"
              ? "Try a different search or status."
              : "Orders will appear here as they come in."}
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li
              key={order.id}
              className="overflow-hidden rounded-2xl border border-sumi/10 bg-rice"
            >
              <div className="flex flex-col gap-3 border-b border-sumi/10 bg-washi/30 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-bold tracking-wider">
                    {order.orderNumber}
                  </span>
                  <Badge
                    variant={
                      order.status === "pending"
                        ? "yuzu"
                        : order.status === "cancelled"
                          ? "shiso"
                          : order.status === "completed"
                            ? "success"
                            : "default"
                    }
                  >
                    {ORDER_STATUS_LABELS[order.status]}
                  </Badge>
                  <span className="text-[10px] text-sumi/40">
                    {formatDate(order.createdAt)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-semibold tabular-nums">
                    {formatPrice(order.total)}
                  </span>
                  <form action={updateOrderStatusAction} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={order.id} />
                    <label htmlFor={`status-${order.id}`} className="sr-only">
                      Status for {order.orderNumber}
                    </label>
                    <Select
                      id={`status-${order.id}`}
                      name="status"
                      defaultValue={order.status}
                      className="h-8 w-40 text-[11px]"
                    >
                      {ORDER_STATUSES.map((value) => (
                        <option key={value} value={value}>
                          {ORDER_STATUS_LABELS[value]}
                        </option>
                      ))}
                    </Select>
                    <Button type="submit" size="sm" className="h-8 px-3 text-[11px]">
                      Update
                    </Button>
                  </form>
                </div>
              </div>

              <div className="grid gap-5 px-5 py-4 lg:grid-cols-[1fr_1fr]">
                <div>
                  <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-sumi/60">
                    <span className="font-semibold text-sumi">
                      {order.customer.name}
                    </span>
                    <a
                      href={`mailto:${order.customer.email}`}
                      className="flex items-center gap-1.5 hover:text-forest"
                    >
                      <Mail className="size-3" aria-hidden="true" />
                      {order.customer.email}
                    </a>
                    <a
                      href={`tel:${order.customer.phone.replace(/\s/g, "")}`}
                      className="flex items-center gap-1.5 hover:text-forest"
                    >
                      <Phone className="size-3" aria-hidden="true" />
                      {order.customer.phone}
                    </a>
                  </div>

                  <div className="mt-3 rounded-xl bg-washi/45 p-3 text-[11px] leading-5 text-sumi/55">
                    <p className="flex items-center gap-1.5 font-semibold text-sumi">
                      {order.fulfilment === "delivery" ? (
                        <MapPin className="size-3 text-moss" aria-hidden="true" />
                      ) : (
                        <Clock className="size-3 text-moss" aria-hidden="true" />
                      )}
                      {order.fulfilment === "delivery" ? "Deliver" : "Collect"} ·{" "}
                      {order.requestedFor}
                    </p>
                    {order.fulfilment === "delivery" ? (
                      <p className="mt-1">
                        {order.address}, {order.postcode}
                      </p>
                    ) : (
                      <p className="mt-1">
                        Collection point:{" "}
                        {collectionPointLabel(order.collectionPoint) ||
                          "to be confirmed"}
                      </p>
                    )}
                    {order.packagingReturnedAt ? (
                      <p className="mt-1 font-semibold text-moss">
                        Packaging returned {formatDate(order.packagingReturnedAt)}
                      </p>
                    ) : order.status !== "cancelled" ? (
                      <form action={setPackagingReturnedAction} className="mt-2">
                        <input type="hidden" name="id" value={order.id} />
                        <Button
                          type="submit"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2.5 text-[11px]"
                        >
                          Mark packaging returned
                        </Button>
                      </form>
                    ) : null}
                    {order.notes ? (
                      <p className="mt-1 border-t border-sumi/10 pt-1">
                        <span className="font-semibold">Notes:</span> {order.notes}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <ul className="space-y-1.5 text-xs">
                    {order.items.map((item, index) => (
                      <li key={`${item.menuItemId}-${index}`}>
                        <div className="flex justify-between gap-3">
                          <span className="text-sumi/60">
                            <span className="font-semibold text-sumi">
                              {item.quantity}×
                            </span>{" "}
                            {item.name}
                          </span>
                          <span className="tabular-nums text-sumi/45">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                        {item.customMaki ? (
                          <p className="mt-0.5 pl-6 text-[11px] leading-4 text-sumi/50">
                            {customMakiSpec(item.customMaki)}
                            {item.allergens && item.allergens.length > 0
                              ? ` · Allergens: ${item.allergens.join(", ")}`
                              : ""}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-2 space-y-1 border-t border-sumi/10 pt-2 text-[11px] text-sumi/45">
                    <p className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="tabular-nums">{formatPrice(order.subtotal)}</span>
                    </p>
                    {order.deliveryFee > 0 ? (
                      <p className="flex justify-between">
                        <span>Delivery</span>
                        <span className="tabular-nums">
                          {formatPrice(order.deliveryFee)}
                        </span>
                      </p>
                    ) : null}
                    {order.discount > 0 ? (
                      <p className="flex justify-between text-moss">
                        <span>Discount</span>
                        <span className="tabular-nums">
                          −{formatPrice(order.discount)}
                        </span>
                      </p>
                    ) : null}
                    {order.pointsRedeemed > 0 ? (
                      <p className="flex justify-between text-moss">
                        <span>Green Points</span>
                        <span className="tabular-nums">
                          −{formatPrice(order.pointsRedeemed)}
                        </span>
                      </p>
                    ) : null}
                    <p className="flex justify-between font-bold text-sumi">
                      <span>Total</span>
                      <span className="tabular-nums">{formatPrice(order.total)}</span>
                    </p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 ? (
        <nav
          aria-label="Order pages"
          className="flex items-center justify-between border-t border-sumi/10 pt-4 text-xs"
        >
          {page > 1 ? (
            <Link
              href={pageHref(page - 1)}
              className="inline-flex items-center gap-1.5 font-semibold text-forest"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sumi/40">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link
              href={pageHref(page + 1)}
              className="inline-flex items-center gap-1.5 font-semibold text-forest"
            >
              Next <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}

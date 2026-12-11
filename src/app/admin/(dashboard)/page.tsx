import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  ClipboardList,
  MessageSquare,
  PoundSterling,
  Star,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getDashboardData, getStandingOrders } from "@/lib/data";
import {
  collectionPointLabel,
  ORDER_STATUS_LABELS,
  WEEKDAY_NAMES,
} from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminOverviewPage() {
  const data = await getDashboardData();
  const standingOrders = await getStandingOrders();

  const stats = [
    {
      label: "Orders today",
      value: String(data.ordersToday),
      note: `${data.pendingOrders} still in the kitchen`,
      icon: ClipboardList,
      href: "/admin/orders",
    },
    {
      label: "Revenue · 7 days",
      value: formatPrice(data.weekRevenue),
      note: `${data.weekOrders} paid orders`,
      icon: PoundSterling,
      href: "/admin/orders",
    },
    {
      label: "New enquiries",
      value: String(data.newInquiries),
      note: "Unread contact messages",
      icon: MessageSquare,
      href: "/admin/inquiries",
    },
    {
      label: "Reviews waiting",
      value: String(data.pendingReviews),
      note: "Awaiting moderation",
      icon: Star,
      href: "/admin/testimonials",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-moss">
            Overview
          </p>
          <h1 className="mt-1.5 font-display text-4xl tracking-[-0.04em]">
            Today in the kitchen.
          </h1>
          <p className="mt-1 text-sm text-sumi/50">
            {formatDate(new Date())} · live from the database
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/menu/new"
            className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2.5 text-xs font-bold text-rice transition hover:bg-sumi"
          >
            Add a dish
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/admin/orders?status=pending"
            className="inline-flex items-center gap-2 rounded-full border border-sumi/15 bg-rice px-4 py-2.5 text-xs font-bold text-sumi transition hover:border-forest"
          >
            New orders
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group rounded-2xl border border-sumi/10 bg-rice p-5 transition hover:-translate-y-0.5 hover:border-forest/25 hover:shadow-lg hover:shadow-sumi/5"
          >
            <div className="flex items-center justify-between">
              <stat.icon className="size-4 text-moss" aria-hidden="true" />
              <ArrowUpRight className="size-3.5 text-sumi/20 transition group-hover:text-forest" aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-3xl tabular-nums tracking-tight">
              {stat.value}
            </p>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-sumi/40">
              {stat.label}
            </p>
            <p className="mt-2 text-[11px] text-sumi/45">{stat.note}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_0.5fr]">
        <section className="overflow-hidden rounded-2xl border border-sumi/10 bg-rice">
          <div className="flex items-center justify-between border-b border-sumi/10 px-5 py-4">
            <h2 className="font-display text-xl">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="text-[11px] font-bold text-forest link-underline"
            >
              View all
            </Link>
          </div>
          {data.recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[38rem] text-left text-xs">
                <thead>
                  <tr className="border-b border-sumi/10 bg-washi/40 text-[9px] font-bold uppercase tracking-[0.12em] text-sumi/40">
                    <th scope="col" className="px-5 py-2.5">Order</th>
                    <th scope="col" className="px-3 py-2.5">Customer</th>
                    <th scope="col" className="px-3 py-2.5">Type</th>
                    <th scope="col" className="px-3 py-2.5">Total</th>
                    <th scope="col" className="px-5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-sumi/5 last:border-0">
                      <td className="px-5 py-3">
                        <span className="font-mono text-[10px] font-bold">
                          {order.orderNumber}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-sumi/35">
                          {formatDate(order.createdAt)}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="block font-semibold">{order.customer.name}</span>
                        <span className="text-[10px] text-sumi/40">{order.customer.email}</span>
                      </td>
                      <td className="px-3 py-3 capitalize text-sumi/55">
                        {order.fulfilment}
                      </td>
                      <td className="px-3 py-3 font-semibold tabular-nums">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-5 py-3 text-right">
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 py-12 text-center text-sm text-sumi/45">
              No orders yet. They will appear here as soon as the first one lands.
            </p>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-2xl border border-sumi/10 bg-rice p-5">
            <h2 className="font-display text-xl">Popular dishes</h2>
            {data.popularItems.length > 0 ? (
              <ol className="mt-4 space-y-3">
                {data.popularItems.map((item, index) => (
                  <li key={item._id} className="flex items-center gap-3 text-xs">
                    <span className="font-display text-lg text-sumi/20">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 font-semibold">{item.name}</span>
                    <span className="text-[10px] font-bold text-moss">
                      {item.quantity} sold
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-xs leading-5 text-sumi/45">
                Sales data appears after the first orders.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-sumi/10 bg-rice p-5">
            <h2 className="font-display text-xl">Standing weekly orders</h2>
            {standingOrders.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {standingOrders.map((standing) => (
                  <li key={standing.id} className="text-xs">
                    <span className="block font-semibold">
                      Every {WEEKDAY_NAMES[standing.weekday] ?? "week"}{" "}
                      {standing.time} ·{" "}
                      {collectionPointLabel(standing.collectionPointId) ||
                        "point TBC"}
                    </span>
                    <span className="mt-0.5 block text-sumi/50">
                      {standing.name} · {standing.itemCount} pieces a week
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs leading-5 text-sumi/45">
                Customers can save a weekly box from their account. It will
                show up here for prep planning.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-forest/15 bg-forest p-5 text-rice">
            <h2 className="font-display text-xl">Quick actions</h2>
            <ul className="mt-3 space-y-1 text-xs">
              {[
                { href: "/admin/menu/new", label: "Create a new dish" },
                { href: "/admin/inquiries?status=new", label: "Read new enquiries" },
                { href: "/admin/testimonials", label: "Moderate reviews" },
                { href: "/admin/content", label: "Update opening hours" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex items-center justify-between rounded-lg px-2 py-2 text-rice/70 transition hover:bg-rice/10 hover:text-yuzu"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

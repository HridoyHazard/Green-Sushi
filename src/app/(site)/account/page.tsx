import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, LogOut, ShieldCheck } from "lucide-react";
import { ProfileForm } from "@/components/account/profile-form";
import { PasswordForm } from "@/components/account/password-form";
import { TasteForm } from "@/components/account/taste-form";
import {
  ReorderActions,
  type ResolvedLine,
} from "@/components/account/reorder-actions";
import { StandingOrderForm } from "@/components/account/standing-order-form";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { requireCustomerPage } from "@/lib/auth";
import {
  collectionPointLabel,
  FULFILMENT_LABELS,
  ORDER_STATUS_LABELS,
  WEEKDAY_NAMES,
  type OrderStatus,
} from "@/lib/constants";
import { getCustomerOrders, getCustomerProfile, getMenuItems } from "@/lib/data";
import { customMakiSummary } from "@/lib/maki";
import { formatDate, formatPrice } from "@/lib/utils";
import { logoutCustomerAction } from "./actions";

export const metadata: Metadata = {
  title: "Your account",
  description: "Your Green Sushi profile and order history.",
  robots: { index: false, follow: false },
};

function statusVariant(
  status: OrderStatus,
): "shiso" | "success" | "yuzu" | "default" {
  if (status === "cancelled") return "shiso";
  if (status === "completed") return "success";
  if (status === "pending") return "yuzu";
  return "default";
}

export default async function AccountPage() {
  const session = await requireCustomerPage("/account");
  const profile = await getCustomerProfile(session.sub);

  if (!profile) redirect("/login?next=%2Faccount");

  const orders = await getCustomerOrders(session);
  const firstName = profile.name.split(" ")[0] || "there";

  const menuById = new Map(
    (await getMenuItems()).map((item) => [item.id, item]),
  );
  const resolveLines = (
    lines: {
      menuItemId: string;
      quantity: number;
      customMaki?: import("@/lib/maki").CustomMakiInput;
    }[],
  ): ResolvedLine[] =>
    lines.map((line) => {
      if (line.customMaki) {
        const summary = customMakiSummary(line.customMaki);
        const signature = `${line.customMaki.base}|${line.customMaki.filling}|${line.customMaki.sauce}|${[...line.customMaki.extras].sort().join("+")}`;
        return {
          id: `custom:${signature}`,
          menuItemId: "custom-maki",
          name: summary?.name ?? "Build-your-own maki",
          slug: "custom-maki",
          image: "/images/maki-board.jpg",
          price: summary?.price ?? 0,
          dietary: summary?.dietary ?? [],
          allergens: summary?.allergens ?? [],
          spiceLevel: line.customMaki.sauce === "spicy-mayo" ? 2 : 0,
          category: "signature-rolls",
          collectionPointId: "",
          customMaki: line.customMaki,
          quantity: line.quantity,
          available: Boolean(summary),
        };
      }
      const item = menuById.get(line.menuItemId);
      return {
        id: line.menuItemId,
        name: item?.name ?? "A dish that left the menu",
        slug: item?.slug ?? "",
        image: item?.image ?? "",
        price: item?.price ?? 0,
        dietary: item?.dietary ?? [],
        allergens: item?.allergens ?? [],
        spiceLevel: item?.spiceLevel ?? 0,
        category: item?.category ?? "",
        collectionPointId: item?.collectionPointId ?? "",
        quantity: line.quantity,
        available: Boolean(item?.available),
      };
    });
  const usualLines = orders[0] ? resolveLines(orders[0].items) : [];
  const standingLines = resolveLines(profile.standingOrder.items);
  const standing = profile.standingOrder;
  const standingReady =
    standing.active &&
    standing.collectionPointId &&
    standingLines.some((line) => line.available);

  return (
    <>
      <section className="border-b border-sumi/10 texture-washi">
        <div className="container-page py-12 sm:py-16">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="rule-label">Your account</p>
              <h1 className="mt-4 max-w-2xl font-display text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl">
                Good to see you,
                <br />
                <em className="text-moss">{firstName}.</em>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-sumi/60">
                Your details, passwords and order history live here. Checkout
                fills in what it can.
              </p>
            </div>

            <form action={logoutCustomerAction}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut aria-hidden="true" />
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </section>

      <section className="bg-rice py-10 sm:py-14">
        <div className="container-page">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/40 p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl">Your details</h2>
                  <p className="mt-1 text-xs leading-5 text-sumi/50">
                    Used to prefill checkout. You can still change it there.
                  </p>
                </div>
                <ShieldCheck className="size-5 shrink-0 text-moss" aria-hidden="true" />
              </div>
              <div className="mt-6">
                <ProfileForm profile={profile} />
              </div>
              <p className="mt-5 rounded-xl bg-sage/15 px-4 py-3 text-xs leading-5 text-sumi/65">
                <span className="font-semibold text-forest">
                  Green Points: {profile.greenPoints}
                </span>{" "}
                ({formatPrice(profile.greenPoints)} off). You earn 10 points
                every time the kitchen logs a box return.
              </p>
            </div>

            <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/40 p-6 sm:p-8">
              <h2 className="font-display text-2xl">Password</h2>
              <p className="mt-1 text-xs leading-5 text-sumi/50">
                Changing it signs out any other devices.
              </p>
              <div className="mt-6">
                <PasswordForm />
              </div>
            </div>
            <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/40 p-6 sm:col-span-2 sm:p-8">
              <h2 className="font-display text-2xl">Taste profile</h2>
              <p className="mt-1 text-xs leading-5 text-sumi/50">
                Spice heat and the filters your menu and picks should respect.
              </p>
              <div className="mt-6">
                <TasteForm taste={profile.taste} />
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/40 p-6 sm:col-span-2 sm:p-8">
              <h2 className="font-display text-2xl">Standing weekly order</h2>
              <p className="mt-1 text-xs leading-5 text-sumi/50">
                Same box, same slot, every week. One tap here loads it into
                checkout for you to confirm — the kitchen can plan prep around
                it.
              </p>
              {standing.active && standing.items.length > 0 ? (
                <p className="mt-4 rounded-xl bg-sage/15 px-4 py-3 text-sm font-semibold text-forest">
                  Every {WEEKDAY_NAMES[standing.weekday] ?? "week"}{" "}
                  {standing.time}
                  {collectionPointLabel(standing.collectionPointId)
                    ? ` · ${collectionPointLabel(standing.collectionPointId)} collection`
                    : ""}
                </p>
              ) : null}
              {orders[0] ? (
                <div className="mt-6">
                  <StandingOrderForm
                    standing={standing}
                    lastOrderId={orders[0].id}
                    lastOrderLabel={`order ${orders[0].orderNumber}`}
                  />
                </div>
              ) : (
                <p className="mt-4 text-sm leading-6 text-sumi/55">
                  Place your first order and you can save it as a standing
                  weekly box from here.
                </p>
              )}
            </div>
          </div>

          <section aria-labelledby="orders-heading" className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="rule-label">Order history</p>
                <h2
                  id="orders-heading"
                  className="mt-3 font-display text-3xl tracking-tight sm:text-4xl"
                >
                  Your boxes.
                </h2>
              </div>
              <Link
                href="/menu"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Order again
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>

            {orders.length > 0 ? (
              <div className="mt-6">
                <ReorderActions
                  usual={usualLines}
                  standing={
                    standingReady
                      ? {
                          pointId: standing.collectionPointId,
                          whenText: `${WEEKDAY_NAMES[standing.weekday] ?? "Weekly"} ${standing.time}`,
                          lines: standingLines,
                        }
                      : null
                  }
                />
              </div>
            ) : null}

            {orders.length === 0 ? (
              <div className="mt-6 rounded-[1.75rem] border border-dashed border-sumi/20 bg-washi/30 px-6 py-12 text-center">
                <p className="font-display text-2xl">Nothing here yet.</p>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-sumi/55">
                  Your first order will appear here. Place an order and it
                  will show up here.
                </p>
                <Link
                  href="/menu"
                  className={buttonVariants({ className: "mt-5" })}
                >
                  Browse the menu
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="mt-6 space-y-3">
                {orders.map((order) => (
                  <li
                    key={order.id}
                    className="rounded-2xl border border-sumi/10 bg-rice p-5 shadow-sm shadow-sumi/5 sm:p-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-bold tracking-[0.12em] text-forest">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1.5 text-[11px] font-semibold text-sumi/45">
                          {formatDate(order.createdAt, false)} ·{" "}
                          {FULFILMENT_LABELS[order.fulfilment]}
                          {order.fulfilment === "collection" &&
                          collectionPointLabel(order.collectionPoint)
                            ? ` · ${collectionPointLabel(order.collectionPoint)}`
                            : null}
                        </p>
                      </div>
                      <Badge variant={statusVariant(order.status)}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-sumi/70">
                      {order.items
                        .map((item) => `${item.quantity}× ${item.name}`)
                        .join(" · ")}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-sumi/10 pt-4">
                      <span className="font-display text-xl tabular-nums">
                        {formatPrice(order.total)}
                      </span>
                      <Link
                        href={`/order/${order.publicToken}`}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest transition hover:text-sumi"
                      >
                        View order
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </section>
    </>
  );
}

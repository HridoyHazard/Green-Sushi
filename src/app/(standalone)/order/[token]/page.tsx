import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Leaf,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
} from "lucide-react";
import Image from "next/image";
import QRCode from "qrcode";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getOrderByToken, getSiteContent } from "@/lib/data";
import { formatDate, formatPrice } from "@/lib/utils";
import { customMakiSpec } from "@/lib/maki";
import {
  collectionPointLabel,
  ORDER_STATUS_LABELS,
} from "@/lib/constants";

export const revalidate = 0;

const getOrder = cache(getOrderByToken);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const order = await getOrder(token);

  // Resolve before streaming so an unknown token is a real 404.
  if (!order) notFound();

  return {
    title: `Order ${order.orderNumber}`,
    description: "Your Green Sushi order confirmation.",
    robots: { index: false, follow: false },
  };
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [order, content] = await Promise.all([
    getOrder(token),
    getSiteContent(),
  ]);

  if (!order) notFound();

  const origin = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  let qrDataUrl: string | null = null;
  try {
    qrDataUrl = await QRCode.toDataURL(`${origin}/order/${order.publicToken}`, {
      margin: 1,
      width: 176,
    });
  } catch {
    qrDataUrl = null;
  }

  const statusTone =
    order.status === "cancelled"
      ? "shiso"
      : order.status === "completed"
        ? "success"
        : order.status === "pending"
          ? "yuzu"
          : "default";

  const pieces = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <section className="bg-rice py-12 sm:py-20">
      <div className="container-page">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-[2rem] border border-sumi/10 bg-washi/40 shadow-xl shadow-sumi/5">
          <div className="border-b border-sumi/10 bg-forest px-6 py-8 text-rice sm:px-10 sm:py-10">
            <span className="flex size-12 items-center justify-center rounded-full bg-yuzu text-sumi">
              <CheckCircle2 className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-5 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-yuzu">
              Order received
            </p>
            <h1 className="mt-2 font-display text-4xl leading-none tracking-[-0.04em] sm:text-5xl">
              The kitchen has it.
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full border border-rice/25 px-3 py-1.5 font-mono text-xs font-bold tracking-wider">
                {order.orderNumber}
              </span>
              <Badge variant={statusTone}>
                {ORDER_STATUS_LABELS[order.status]}
              </Badge>
              <span className="text-xs text-rice/55">
                Placed {formatDate(order.createdAt)}
              </span>
            </div>
          </div>

          <div className="grid gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h2 className="font-display text-2xl">In the box</h2>
              <ul className="mt-4 divide-y divide-sumi/10 border-y border-sumi/10">
                {order.items.map((item, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between gap-4 py-3 text-sm"
                  >
                    <span>
                      <span className="font-semibold">{item.quantity}×</span>{" "}
                      {item.name}
                      {item.customMaki ? (
                        <span className="mt-0.5 block text-[11px] leading-4 text-sumi/50">
                          {customMakiSpec(item.customMaki)}
                        </span>
                      ) : null}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-sumi/60">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-sumi/60">
                  <dt>Delivery</dt>
                  <dd className="tabular-nums">
                    {order.fulfilment === "collection"
                      ? "Collection"
                      : order.deliveryFee === 0
                        ? "Free"
                        : formatPrice(order.deliveryFee)}
                  </dd>
                </div>
                {order.discount > 0 ? (
                  <div className="flex justify-between font-semibold text-moss">
                    <dt>Student discount</dt>
                    <dd className="tabular-nums">
                      −{formatPrice(order.discount)}
                    </dd>
                  </div>
                ) : null}
                {order.pointsRedeemed > 0 ? (
                  <div className="flex justify-between font-semibold text-moss">
                    <dt>Green Points</dt>
                    <dd className="tabular-nums">
                      −{formatPrice(order.pointsRedeemed)}
                    </dd>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between border-t border-sumi/10 pt-3 text-base font-bold">
                  <dt>Total to pay</dt>
                  <dd className="font-display text-2xl tabular-nums">
                    {formatPrice(order.total)}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 rounded-xl bg-sage/15 px-4 py-3 text-[11px] leading-5 text-sumi/60">
                Pay on {order.fulfilment} by card or cash. The kitchen will email
                you if anything needs changing. Save this page — it is your
                confirmation.
              </p>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-sumi/10 bg-rice/75 p-5">
                <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-sumi/45">
                  {order.fulfilment === "delivery" ? (
                    <MapPin className="size-3.5" aria-hidden="true" />
                  ) : (
                    <ShoppingBag className="size-3.5" aria-hidden="true" />
                  )}
                  {order.fulfilment === "delivery"
                    ? "Delivering to"
                    : "Collecting from"}
                </h2>
                <p className="mt-2 text-sm font-semibold">
                  {order.fulfilment === "delivery"
                    ? order.address
                    : collectionPointLabel(order.collectionPoint)
                      ? `${collectionPointLabel(order.collectionPoint)} collection point`
                      : "Collection point to be confirmed"}
                </p>
                {order.fulfilment === "delivery" ? (
                  <p className="text-sm text-sumi/60">{order.postcode}</p>
                ) : (
                  <p className="mt-1 text-[11px] leading-5 text-sumi/50">
                    {collectionPointLabel(order.collectionPoint)
                      ? "Bring your order number when you collect."
                      : "The exact door is confirmed by email. Bring your order number."}
                  </p>
                )}
                <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-moss">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {order.requestedFor}
                </p>
              </div>

              <div className="rounded-2xl border border-sumi/10 bg-rice/75 p-5 text-sm">
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-sumi/45">
                  Need to change something?
                </h2>
                <a
                  href={`tel:${content.phone.replace(/\s/g, "")}`}
                  className="mt-3 flex items-center gap-2 font-semibold hover:text-forest"
                >
                  <Phone className="size-3.5 text-moss" aria-hidden="true" />
                  {content.phone}
                </a>
                <a
                  href={`mailto:${content.email}?subject=Order ${order.orderNumber}`}
                  className="mt-2 flex items-center gap-2 font-semibold hover:text-forest"
                >
                  <Mail className="size-3.5 text-moss" aria-hidden="true" />
                  {content.email}
                </a>
              </div>

              <div className="flex flex-col gap-2">
                <Link
                  href="/menu"
                  className={buttonVariants({ className: "w-full" })}
                >
                  Back to the menu
                </Link>
                <Link
                  href="/contact"
                  className={buttonVariants({
                    variant: "outline",
                    className: "w-full",
                  })}
                >
                  Contact the kitchen
                </Link>
              </div>
            </div>
          </div>

          {order.status !== "cancelled" ? (
            <div className="border-t border-sumi/10 px-6 py-8 sm:px-10">
              <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-sumi/45">
                <Leaf className="size-3.5 text-moss" aria-hidden="true" />
                Your impact
              </h2>
              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="font-semibold">In this box</dt>
                  <dd className="mt-1 text-sumi/60">
                    {pieces} piece{pieces === 1 ? "" : "s"}, packed
                    plastic-free in paper, card or compostable materials.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">Journey</dt>
                  <dd className="mt-1 text-sumi/60">
                    {order.fulfilment === "collection"
                      ? "Collected in person — no delivery trip."
                      : "Grouped with nearby orders where possible."}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold">Return the box</dt>
                  <dd className="mt-1 text-sumi/60">
                    {order.packagingReturnedAt
                      ? `Packaging returned ${formatDate(order.packagingReturnedAt)} — thank you.`
                      : `Bring the box back and quote ${order.orderNumber}; we'll log the return.`}
                  </dd>
                  {qrDataUrl && !order.packagingReturnedAt ? (
                    <div className="mt-3">
                      <Image
                        src={qrDataUrl}
                        alt="QR code linking to this order, for returning the box"
                        width={112}
                        height={112}
                        unoptimized
                        className="rounded-xl border border-sumi/10 bg-white p-1.5"
                      />
                      <p className="mt-1.5 text-[11px] leading-4 text-sumi/50">
                        Scan to reopen this order when you return the box —
                        returning it earns 10 Green Points.
                      </p>
                    </div>
                  ) : null}
                </div>
              </dl>
              <p className="mt-4 text-[11px] leading-5 text-sumi/50">
                These are this order&apos;s facts, not estimates. See the
                running totals on our{" "}
                <Link href="/sustainability" className="font-semibold text-forest link-underline">
                  sustainability page
                </Link>
                .
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

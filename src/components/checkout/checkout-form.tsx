"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { ArrowRight, Loader2, Minus, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { COLLECTION_POINTS } from "@/lib/constants";
import { tasteConflicts } from "@/lib/taste";
import { buildTimeWindows } from "@/lib/time-windows";
import { checkoutFormSchema } from "@/lib/validation";
import type { CustomerProfile, SiteContentData } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

type CheckoutFormInput = z.input<typeof checkoutFormSchema>;
type CheckoutFormValues = z.output<typeof checkoutFormSchema>;

export function CheckoutForm({
  content,
  defaults,
  initialPoint,
  initialWhen,
}: {
  content: SiteContentData;
  initialPoint?: string;
  initialWhen?: string;
  defaults?: Pick<
    CustomerProfile,
    "name" | "email" | "phone" | "address" | "postcode" | "taste" | "greenPoints"
  >;
}) {
  const router = useRouter();
  const { items, subtotal, hydrated, setQuantity, removeItem, clear } =
    useCart();
  const [serverError, setServerError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const requestId = useRef("");

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormInput, unknown, CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customer: {
        name: defaults?.name ?? "",
        email: defaults?.email ?? "",
        phone: defaults?.phone ?? "",
      },
      fulfilment: "collection",
      collectionPoint: initialPoint ?? "",
      address: defaults?.address ?? "",
      postcode: defaults?.postcode ?? "",
      requestedFor: initialWhen ?? "As soon as possible",
      notes: "",
      discountCode: "",
      redeemPoints: false,
      allergenAck: false,
    },
  });

  const fulfilment = useWatch({ control, name: "fulfilment" });
  const selectedPoint = useWatch({ control, name: "collectionPoint" });
  const timeOptions = useMemo(() => buildTimeWindows(), []);
  const discountCode = useWatch({ control, name: "discountCode" })?.trim().toUpperCase();
  const studentDiscount =
    discountCode === content.studentCode.trim().toUpperCase();
  const deliveryFee =
    fulfilment === "delivery"
      ? subtotal >= content.freeDeliveryThreshold
        ? 0
        : content.deliveryFee
      : 0;
  const discount = studentDiscount
    ? Math.round((subtotal * content.studentDiscount) / 100)
    : 0;
  const redeemPoints = useWatch({ control, name: "redeemPoints" });
  const pointsBalance = defaults?.greenPoints ?? 0;
  const pointsValue = redeemPoints
    ? Math.min(pointsBalance, Math.max(0, subtotal - discount))
    : 0;
  const total = Math.max(0, subtotal + deliveryFee - discount - pointsValue);
  const belowMinimum =
    fulfilment === "delivery" && subtotal > 0 && subtotal < content.minimumOrder;
  const conflicts = tasteConflicts(
    items.map((item) => ({
      name: item.name,
      dietary: item.dietary ?? [],
      allergens: item.allergens ?? [],
      spiceLevel: item.spiceLevel ?? 0,
    })),
    defaults?.taste,
  );
  const cityConflicts = items
    .filter(
      (item) =>
        item.collectionPointId &&
        !(
          fulfilment === "collection" &&
          item.collectionPointId === selectedPoint
        ),
    )
    .map((item) => item.name);

  useEffect(() => {
    // Don't bounce to the menu when the basket empties because the order was placed.
    if (hydrated && items.length === 0 && !orderPlaced) {
      router.replace("/menu");
    }
  }, [hydrated, items.length, orderPlaced, router]);

  if (!hydrated) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-moss" aria-hidden="true" />
        <span className="sr-only">Loading your basket</span>
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  async function onSubmit(values: CheckoutFormValues) {
    setServerError("");
    if (belowMinimum) {
      setServerError(
        `Delivery orders start at ${formatPrice(content.minimumOrder)}. Add a little more or choose collection.`,
      );
      return;
    }

    if (!requestId.current) {
      requestId.current = crypto.randomUUID();
    }

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          items: items.map((item) =>
            item.customMaki
              ? {
                  id: "custom-maki",
                  quantity: item.quantity,
                  customMaki: item.customMaki,
                }
              : {
                  id: item.menuItemId ?? item.id,
                  quantity: item.quantity,
                },
          ),
          clientRequestId: requestId.current,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
        orderNumber?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!response.ok || !data.ok || !data.token) {
        if (response.status === 401) {
          toast.error(
            "Your session has ended. Please sign in again to finish your order.",
          );
          router.push(`/login?next=${encodeURIComponent("/checkout")}`);
          return;
        }
        if (data.fieldErrors) {
          for (const [path, messages] of Object.entries(data.fieldErrors)) {
            if (messages[0]) {
              setError(path as Parameters<typeof setError>[0], {
                message: messages[0],
              });
            }
          }
        }
        setServerError(data.error ?? "The kitchen could not take that order.");
        toast.error(data.error ?? "The kitchen could not take that order.");
        return;
      }

      setOrderPlaced(true);
      clear();
      requestId.current = "";
      toast.success("Order received", {
        description: `Order ${data.orderNumber ?? ""} is with the kitchen.`,
      });
      router.push(`/order/${data.token}`);
    } catch {
      setServerError(
        "Could not reach the kitchen. Check your connection and try again.",
      );
    }
  }

  return (
    <form
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event);
      }}
      noValidate
      className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start"
    >
      <div className="space-y-8">
        <section aria-labelledby="contact-heading">
          <h2 id="contact-heading" className="font-display text-2xl">
            1. Who is it for?
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="checkout-name">
                Full name
              </label>
              <Input
                id="checkout-name"
                autoComplete="name"
                placeholder="Your name"
                aria-invalid={Boolean(errors.customer?.name)}
                {...register("customer.name")}
              />
              <FieldError message={errors.customer?.name?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="checkout-email">
                Email
              </label>
              <Input
                id="checkout-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.customer?.email)}
                {...register("customer.email")}
              />
              <FieldError message={errors.customer?.email?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="checkout-phone">
                Phone
              </label>
              <Input
                id="checkout-phone"
                type="tel"
                autoComplete="tel"
                placeholder="07700 900000"
                aria-invalid={Boolean(errors.customer?.phone)}
                {...register("customer.phone")}
              />
              <FieldError message={errors.customer?.phone?.message} />
            </div>
          </div>
        </section>

        <section aria-labelledby="fulfilment-heading">
          <h2 id="fulfilment-heading" className="font-display text-2xl">
            2. Collection or delivery?
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(
              [
                {
                  value: "collection",
                  title: "Collection",
                  note: "Choose your point below. Confirmed on your order page.",
                },
                {
                  value: "delivery",
                  title: "Local delivery",
                  note: `${formatPrice(content.deliveryFee)} · free over ${formatPrice(content.freeDeliveryThreshold)}`,
                },
              ] as const
            ).map((option) => (
              <label
                key={option.value}
                className={cn(
                  "relative cursor-pointer rounded-2xl border p-4 transition",
                  fulfilment === option.value
                    ? "border-forest bg-forest/[0.045] ring-1 ring-forest"
                    : "border-sumi/15 bg-rice/60 hover:border-forest/30",
                )}
              >
                <input
                  type="radio"
                  value={option.value}
                  className="sr-only"
                  {...register("fulfilment")}
                />
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{option.title}</span>
                  <span
                    className={cn(
                      "flex size-4 items-center justify-center rounded-full border",
                      fulfilment === option.value
                        ? "border-forest bg-forest"
                        : "border-sumi/25",
                    )}
                  >
                    {fulfilment === option.value ? (
                      <span className="size-1.5 rounded-full bg-rice" />
                    ) : null}
                  </span>
                </span>
                <span className="mt-1.5 block text-[11px] leading-4 text-sumi/55">
                  {option.note}
                </span>
              </label>
            ))}
          </div>

          {fulfilment === "collection" ? (
            <div className="mt-4 max-w-md">
              <label className="field-label" htmlFor="checkout-point">
                Collection point
              </label>
              <Select
                id="checkout-point"
                aria-invalid={Boolean(errors.collectionPoint)}
                {...register("collectionPoint")}
              >
                <option value="">Choose a collection point…</option>
                {COLLECTION_POINTS.map((point) => (
                  <option key={point.id} value={point.id}>
                    {point.label}
                  </option>
                ))}
              </Select>
              <FieldError message={errors.collectionPoint?.message} />
              <p className="mt-1.5 text-[11px] text-sumi/50">
                We’ll confirm the exact door with your order. London, Birmingham,
                Manchester, Leeds, Bristol and Glasgow points are open for
                collection.
              </p>
            </div>
          ) : null}

          {fulfilment === "delivery" ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_10rem]">
              <div>
                <label className="field-label" htmlFor="checkout-address">
                  Delivery address
                </label>
                <Input
                  id="checkout-address"
                  autoComplete="street-address"
                  placeholder="House number, street, area"
                  aria-invalid={Boolean(errors.address)}
                  {...register("address")}
                />
                <FieldError message={errors.address?.message} />
              </div>
              <div>
                <label className="field-label" htmlFor="checkout-postcode">
                  Postcode
                </label>
                <Input
                  id="checkout-postcode"
                  autoComplete="postal-code"
                  placeholder="LS1 4DY"
                  className="uppercase"
                  aria-invalid={Boolean(errors.postcode)}
                  {...register("postcode")}
                />
                <FieldError message={errors.postcode?.message} />
              </div>
            </div>
          ) : null}
        </section>

        <section aria-labelledby="time-heading">
          <h2 id="time-heading" className="font-display text-2xl">
            3. When should we start?
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="checkout-time">
                Requested time
              </label>
              <Select id="checkout-time" {...register("requestedFor")}>
                {initialWhen && !timeOptions.includes(initialWhen) ? (
                  <option value={initialWhen}>{initialWhen}</option>
                ) : null}
                {timeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
              <p className="mt-1.5 text-[11px] text-sumi/50">
                We will confirm the exact slot with your order. Large platters
                need a day&apos;s notice.
              </p>
            </div>
            <div>
              <label className="field-label" htmlFor="checkout-discount">
                Student code (optional)
              </label>
              <Input
                id="checkout-discount"
                placeholder={content.studentCode}
                className="uppercase tracking-wider"
                aria-invalid={Boolean(errors.discountCode)}
                {...register("discountCode")}
              />
              <FieldError message={errors.discountCode?.message} />
              {studentDiscount ? (
                <p className="mt-1.5 text-xs font-semibold text-moss">
                  {content.studentDiscount}% student discount applied.
                </p>
              ) : null}
            </div>
          </div>
          <div className="mt-4">
            <label className="field-label" htmlFor="checkout-notes">
              Notes for the kitchen (optional)
            </label>
            <Textarea
              id="checkout-notes"
              placeholder="Allergies, chopsticks, a note on the box…"
              rows={3}
              {...register("notes")}
            />
          </div>
        </section>

        <section aria-labelledby="confirm-heading">
          <h2 id="confirm-heading" className="font-display text-2xl">
            4. Check and confirm
          </h2>
          {conflicts.length > 0 ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-yuzu/50 bg-yuzu/25 px-4 py-3 text-xs leading-5 text-sumi/75"
            >
              <span className="font-semibold">Outside your taste profile: </span>
              {conflicts.join(", ")}. You can still order them — just flagging
              it against the choices on your account.
            </p>
          ) : null}
          {pointsBalance > 0 ? (
            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-sumi/15 bg-washi/45 p-4">
              <input
                type="checkbox"
                className="mt-0.5 size-4 shrink-0 accent-forest"
                {...register("redeemPoints")}
              />
              <span className="text-xs leading-5 text-sumi/70">
                <span className="font-semibold text-sumi">
                  Use {pointsBalance} Green Points
                </span>{" "}
                —{" "}
                {formatPrice(
                  Math.min(pointsBalance, Math.max(0, subtotal - discount)),
                )}{" "}
                off this order. Points are earned by returning your box.
              </span>
            </label>
          ) : null}
          {cityConflicts.length > 0 ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-yuzu/50 bg-yuzu/25 px-4 py-3 text-xs leading-5 text-sumi/75"
            >
              <span className="font-semibold">City-only dishes: </span>
              {cityConflicts.join(", ")} can only be collected from their own
              point. Choose that point above or remove them.
            </p>
          ) : null}
          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-sumi/15 bg-washi/45 p-4">
            <input
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 accent-forest"
              aria-invalid={Boolean(errors.allergenAck)}
              {...register("allergenAck")}
            />
            <span className="text-xs leading-5 text-sumi/70">
              I have checked the allergen information for my order and
              understand this kitchen handles fish, crustaceans, molluscs, egg,
              soy, sesame, mustard and gluten.{" "}
              <Link href="/allergens" className="font-semibold text-forest underline">
                View allergens
              </Link>
              .
            </span>
          </label>
          <FieldError message={errors.allergenAck?.message} />

          <p className="mt-4 rounded-xl bg-sage/15 px-4 py-3 text-[11px] leading-5 text-sumi/60">
            Payment is on collection or delivery by card or cash. No card
            details are requested or stored on this website.
          </p>

          {serverError ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-shiso/25 bg-shiso/[0.07] px-4 py-3 text-xs font-medium text-shiso"
            >
              {serverError}
            </div>
          ) : null}
        </section>
      </div>

      <aside className="lg:sticky lg:top-28">
        <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/50 p-5 sm:p-6">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl">Your box</h2>
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-sumi/40">
              {items.reduce((sum, item) => sum + item.quantity, 0)} pieces
            </span>
          </div>

          <ul className="mt-4 divide-y divide-sumi/10 border-y border-sumi/10">
            {items.map((item) => (
              <li key={item.id} className="flex gap-3 py-3.5">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-mist">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:hover:scale-110"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold leading-5">{item.name}</p>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-sumi/35 transition hover:text-shiso"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      <span className="sr-only">Remove {item.name}</span>
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center rounded-full border border-sumi/15 bg-rice">
                      <button
                        type="button"
                        className="flex size-7 items-center justify-center text-sumi/60"
                        onClick={() => setQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="size-3" aria-hidden="true" />
                        <span className="sr-only">Decrease {item.name}</span>
                      </button>
                      <span className="w-5 text-center text-[11px] font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="flex size-7 items-center justify-center text-sumi/60"
                        onClick={() => setQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="size-3" aria-hidden="true" />
                        <span className="sr-only">Increase {item.name}</span>
                      </button>
                    </div>
                    <span className="text-xs font-semibold tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 text-xs">
            <div className="flex justify-between text-sumi/60">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-sumi/60">
              <dt>Delivery</dt>
              <dd className="tabular-nums">
                {fulfilment === "collection"
                  ? "Collection"
                  : deliveryFee === 0
                    ? "Free"
                    : formatPrice(deliveryFee)}
              </dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between font-semibold text-moss">
                <dt>Student discount</dt>
                <dd className="tabular-nums">−{formatPrice(discount)}</dd>
              </div>
            ) : null}
            {pointsValue > 0 ? (
              <div className="flex justify-between font-semibold text-moss">
                <dt>Green Points</dt>
                <dd className="tabular-nums">−{formatPrice(pointsValue)}</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between border-t border-sumi/10 pt-3 text-base font-bold">
              <dt>Total</dt>
              <dd className="font-display text-2xl tabular-nums">
                {formatPrice(total)}
              </dd>
            </div>
          </dl>

          {belowMinimum ? (
            <p className="mt-3 rounded-lg bg-yuzu/30 px-3 py-2 text-[11px] leading-4 text-sumi/70">
              Delivery starts at {formatPrice(content.minimumOrder)}. Add{" "}
              {formatPrice(content.minimumOrder - subtotal)} more, or switch to
              collection.
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            className="mt-5 w-full"
            disabled={isSubmitting || belowMinimum}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Sending to the kitchen…
              </>
            ) : (
              <>
                Place order · {formatPrice(total)}
                <ArrowRight aria-hidden="true" />
              </>
            )}
          </Button>
          <Link
            href="/menu"
            className="mt-3 block text-center text-xs font-semibold text-sumi/50 transition hover:text-sumi"
          >
            Add something else
          </Link>
        </div>

        <p className="mt-4 px-1 text-[11px] leading-5 text-sumi/45">
          {content.deliveryNote} You will get an order number on the next screen
          — keep it handy for collection.
        </p>
      </aside>
    </form>
  );
}

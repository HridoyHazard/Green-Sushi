"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "./cart-provider";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { buttonVariants } from "@/components/ui/button";
import type { MenuItemData } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export function CartDrawer({
  deliveryFee,
  freeDeliveryThreshold,
}: {
  deliveryFee: number;
  freeDeliveryThreshold: number;
}) {
  const { items, count, subtotal, isOpen, setOpen, setQuantity, removeItem, addItem } =
    useCart();
  const remaining = Math.max(0, freeDeliveryThreshold - subtotal);
  const [catalog, setCatalog] = useState<MenuItemData[]>([]);

  useEffect(() => {
    if (!isOpen || catalog.length > 0) return;
    let cancelled = false;
    fetch("/api/menu")
      .then((response) => response.json())
      .then((data: unknown) => {
        if (!cancelled && Array.isArray(data)) {
          setCatalog(data as MenuItemData[]);
        }
      })
      .catch(() => {
        // Pairings are a nicety; the basket still works without them.
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, catalog.length]);

  const pairings = useMemo(() => {
    const inBasket = new Set(items.map((item) => item.menuItemId ?? item.id));
    return catalog
      .filter(
        (item) => item.category === "sides" && !inBasket.has(item.id),
      )
      .slice(0, 3);
  }, [catalog, items]);

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent
        hideClose
        className="left-auto right-0 top-0 z-[90] flex h-dvh max-h-none w-full max-w-md translate-x-0 translate-y-0 flex-col rounded-none border-y-0 border-r-0 bg-rice p-0 data-[state=open]:animate-[drawer-in_280ms_cubic-bezier(0.22,1,0.36,1)]"
      >
        <div className="flex items-center justify-between border-b border-sumi/10 px-5 py-4">
          <div>
            <DialogTitle className="flex items-center gap-2 text-xl">
              Your order
              {hydratedCount(count)}
            </DialogTitle>
            <DialogDescription className="mt-0.5 text-xs">
              {items.length > 0
                ? `${remaining > 0 ? `${formatPrice(remaining)} away from free delivery` : "Free delivery unlocked"}`
                : "Nothing in the box yet."}
            </DialogDescription>
          </div>
          <DialogClose className="flex size-10 items-center justify-center rounded-full text-sumi/60 transition hover:bg-sumi/5 hover:text-sumi focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest">
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">Close basket</span>
          </DialogClose>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-washi">
              <ShoppingBag className="size-6 text-moss" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-2xl">An empty box</h3>
            <p className="mt-2 max-w-xs text-sm leading-6 text-sumi/60">
              Pick a roll, a nigiri set or a plant-based plate. Everything is
              made after you order.
            </p>
            <DialogClose asChild>
              <Link
                href="/menu"
                className={buttonVariants({ variant: "default", className: "mt-6" })}
              >
                Explore the menu
              </Link>
            </DialogClose>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <ul className="divide-y divide-sumi/10">
                {items.map((item) => (
                  <li key={item.id} className="flex gap-3.5 py-4">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-mist">
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:hover:scale-110"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold leading-5">{item.name}</p>
                          <p className="mt-0.5 text-xs text-sumi/50">
                            {formatPrice(item.price)} each
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="flex size-8 items-center justify-center rounded-full text-sumi/40 transition hover:bg-shiso/10 hover:text-shiso"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                          <span className="sr-only">Remove {item.name}</span>
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center rounded-full border border-sumi/15 bg-white/50">
                          <button
                            type="button"
                            className="flex size-8 items-center justify-center rounded-full text-sumi/65 transition hover:text-sumi"
                            onClick={() => setQuantity(item.id, item.quantity - 1)}
                          >
                            <Minus className="size-3" aria-hidden="true" />
                            <span className="sr-only">Decrease {item.name}</span>
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            className="flex size-8 items-center justify-center rounded-full text-sumi/65 transition hover:text-sumi"
                            onClick={() => setQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus className="size-3" aria-hidden="true" />
                            <span className="sr-only">Increase {item.name}</span>
                          </button>
                        </div>
                        <p className="text-sm font-semibold tabular-nums">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              {pairings.length > 0 ? (
                <div className="mt-2 pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-sumi/45">
                    Complete your bento
                  </h3>
                  <ul className="mt-3 space-y-2">
                    {pairings.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-sumi/10 bg-washi/50 px-3 py-2.5"
                      >
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-semibold">
                            {item.name}
                          </span>
                          <span className="block text-[11px] tabular-nums text-sumi/50">
                            {formatPrice(item.price)}
                          </span>
                        </span>
                        <button
                          type="button"
                          aria-label={`Add ${item.name} to basket`}
                          onClick={() => {
                            addItem({
                              id: item.id,
                              menuItemId: item.id,
                              name: item.name,
                              slug: item.slug,
                              image: item.image,
                              price: item.price,
                              dietary: item.dietary,
                              allergens: item.allergens,
                              spiceLevel: item.spiceLevel,
                              collectionPointId:
                                item.collectionPointId || undefined,
                              category: item.category,
                            });
                            toast.success(`${item.name} added`);
                          }}
                          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-forest px-3 text-[11px] font-bold text-rice transition hover:bg-sumi"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                          Add
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
            <div className="border-t border-sumi/10 bg-rice px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-sumi/60">Subtotal</span>
                <span className="font-semibold tabular-nums">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-[11px] text-sumi/45">
                Delivery from {formatPrice(deliveryFee)} · free over{" "}
                {formatPrice(freeDeliveryThreshold)}. Calculated at checkout.
              </p>
              <DialogClose asChild>
                <Link
                  href="/checkout"
                  className={buttonVariants({
                    variant: "default",
                    size: "lg",
                    className: "mt-4 w-full",
                  })}
                >
                  Checkout
                </Link>
              </DialogClose>
              <DialogClose asChild>
                <button
                  type="button"
                  className="mt-2 w-full py-2 text-center text-xs font-semibold text-sumi/55 transition hover:text-sumi"
                >
                  Keep browsing
                </button>
              </DialogClose>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function hydratedCount(count: number) {
  return count > 0 ? (
    <span className="rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold text-rice">
      {count}
    </span>
  ) : null;
}

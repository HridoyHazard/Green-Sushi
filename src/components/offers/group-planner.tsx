"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import type { MenuItemData } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

const SERVES_PER_PLATTER = 3;

export function GroupPlanner({ bundles }: { bundles: MenuItemData[] }) {
  const { addItem, setOpen } = useCart();
  const [heads, setHeads] = useState(6);

  const platter = useMemo(
    () => [...bundles].sort((a, b) => b.price - a.price)[0] ?? null,
    [bundles],
  );
  const boxes = Math.ceil(heads / SERVES_PER_PLATTER);

  if (!platter) return null;

  const total = platter.price * boxes;

  return (
    <div className="rounded-[1.75rem] border border-sumi/10 bg-rice/70 p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-moss">
            <Users className="size-3.5" aria-hidden="true" /> Group planner
          </p>
          <h2 className="mt-2 font-display text-3xl tracking-tight">
            Feeding {heads}?
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-sumi/55">
            Tell us how many of you there are and we’ll size the platters.
            One checkout, 24 hours’ notice for groups, paid on collection or
            delivery like everything else.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-full border border-sumi/15 bg-washi/60 px-2 py-1.5">
          <button
            type="button"
            aria-label="One fewer person"
            disabled={heads <= 2}
            onClick={() => setHeads((current) => Math.max(2, current - 1))}
            className="flex size-9 items-center justify-center rounded-full text-sumi/60 transition hover:bg-rice disabled:opacity-40"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span className="min-w-16 text-center text-sm font-bold tabular-nums">
            {heads} people
          </span>
          <button
            type="button"
            aria-label="One more person"
            disabled={heads >= 12}
            onClick={() => setHeads((current) => Math.min(12, current + 1))}
            className="flex size-9 items-center justify-center rounded-full text-sumi/60 transition hover:bg-rice disabled:opacity-40"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <input
        type="range"
        min={2}
        max={12}
        value={heads}
        onChange={(event) => setHeads(Number(event.target.value))}
        aria-label="Number of people"
        className="mt-6 w-full accent-forest"
      />

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-washi/60 px-5 py-4">
        <p className="text-sm leading-6 text-sumi/70">
          <span className="font-semibold text-sumi">
            {boxes}× {platter.name}
          </span>{" "}
          feeds {heads} comfortably — {formatPrice(total)} at menu price,
          before student discount.
        </p>
        <Button
          type="button"
          onClick={() => {
            addItem(
              {
                id: platter.id,
                menuItemId: platter.id,
                name: platter.name,
                slug: platter.slug,
                image: platter.image,
                price: platter.price,
                dietary: platter.dietary,
                allergens: platter.allergens,
                spiceLevel: platter.spiceLevel,
                collectionPointId: platter.collectionPointId || undefined,
                category: platter.category,
              },
              boxes,
            );
            toast.success(`${platter.name} ×${boxes} added`, {
              description: "Larger groups: we may confirm details by email.",
              action: { label: "View basket", onClick: () => setOpen(true) },
            });
          }}
        >
          <Plus aria-hidden="true" />
          Add {boxes} platter{boxes === 1 ? "" : "s"}
        </Button>
      </div>
    </div>
  );
}

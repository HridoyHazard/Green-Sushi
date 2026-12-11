"use client";

import { useRouter } from "next/navigation";
import { CalendarClock, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import type { DietaryTag } from "@/lib/constants";
import type { CustomMakiInput } from "@/lib/maki";

export type ResolvedLine = {
  id: string;
  menuItemId?: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  dietary: DietaryTag[];
  allergens: string[];
  spiceLevel: number;
  category?: string;
  collectionPointId?: string;
  customMaki?: CustomMakiInput;
  quantity: number;
  available: boolean;
};

export function ReorderActions({
  usual,
  standing,
}: {
  usual: ResolvedLine[];
  standing?: {
    pointId: string;
    whenText: string;
    lines: ResolvedLine[];
  } | null;
}) {
  const router = useRouter();
  const { addItem } = useCart();

  function load(lines: ResolvedLine[], checkoutHref: string, done: string) {
    const skipped: string[] = [];
    let added = 0;
    for (const line of lines) {
      if (!line.available) {
        skipped.push(line.name);
        continue;
      }
      addItem(
        {
          id: line.id,
          menuItemId: line.menuItemId ?? line.id,
          name: line.name,
          slug: line.slug,
          image: line.image,
          price: line.price,
          dietary: line.dietary,
          allergens: line.allergens,
          spiceLevel: line.spiceLevel,
          category: line.category,
          collectionPointId: line.collectionPointId || undefined,
          customMaki: line.customMaki,
        },
        line.quantity,
      );
      added += 1;
    }
    if (added === 0) {
      toast.error("Nothing from that box is available right now.");
      return;
    }
    toast.success(done, {
      description:
        skipped.length > 0
          ? `Left behind (not available): ${skipped.join(", ")}.`
          : "Review it at checkout, then place the order.",
    });
    router.push(checkoutHref);
  }

  const usualAvailable = usual.some((line) => line.available);

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        disabled={!usualAvailable}
        onClick={() => load(usual, "/checkout", "Your usual is in the basket")}
      >
        <RotateCcw aria-hidden="true" />
        Reorder your usual
      </Button>
      {standing ? (
        <Button
          type="button"
          variant="outline"
          disabled={!standing.lines.some((line) => line.available)}
          onClick={() =>
            load(
              standing.lines,
              `/checkout?point=${encodeURIComponent(standing.pointId)}&when=${encodeURIComponent(standing.whenText)}`,
              "Standing box loaded for this week",
            )
          }
        >
          <CalendarClock aria-hidden="true" />
          Place this week’s standing box
        </Button>
      ) : null}
    </div>
  );
}

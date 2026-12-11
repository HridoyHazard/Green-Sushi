import Image from "next/image";
import { Sparkles } from "lucide-react";
import { AddToCartButton } from "./add-to-cart-button";
import { formatPrice } from "@/lib/utils";
import type { MenuItemData } from "@/lib/types";

export function DailySpecialBanner({ item }: { item: MenuItemData | null }) {
  if (!item) return null;

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-[1.75rem] border border-forest/15 bg-yuzu/40 p-4 sm:p-5">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-mist sm:size-20">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="80px"
          className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:hover:scale-105"
          quality={75}
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-sumi/55">
          <Sparkles className="size-3.5 text-moss" aria-hidden="true" />
          Today&apos;s special
        </p>
        <p className="mt-1 font-display text-xl leading-tight">
          {item.name}
          <span className="ml-2 text-base tabular-nums text-sumi/60">
            {formatPrice(item.price)}
          </span>
        </p>
        {item.available ? (
          <p className="mt-0.5 text-xs text-sumi/55">
            Flagged by the kitchen today — when it&apos;s gone, it&apos;s gone.
          </p>
        ) : (
          <p className="mt-0.5 text-xs font-semibold text-shiso">
            Sold out today — the kitchen flagged it, and it sold through.
          </p>
        )}
      </div>
      {item.available ? <AddToCartButton item={item} /> : null}
    </div>
  );
}

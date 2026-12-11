import Image from "next/image";
import { Leaf } from "lucide-react";
import { AddToCartButton } from "./add-to-cart-button";
import { Badge } from "@/components/ui/badge";
import {
  collectionPointLabel,
  DIETARY_TAGS,
  MENU_CATEGORIES,
} from "@/lib/constants";
import type { MenuItemData } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

const dietLabel = (value: string) =>
  DIETARY_TAGS.find((tag) => tag.value === value)?.label ?? value;

const categoryLabel = (value: string) =>
  MENU_CATEGORIES.find((category) => category.value === value)?.label ?? value;

export function MenuItemCard({
  item,
  tone = "light",
  className,
}: {
  item: MenuItemData;
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-[1.75rem] border transition duration-300",
        dark
          ? "border-rice/10 bg-rice/[0.04] hover:border-rice/25"
          : "border-sumi/10 bg-rice/70 hover:-translate-y-1 hover:border-forest/20 hover:shadow-[0_24px_60px_-40px_rgba(18,33,27,0.45)]",
        className,
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-mist">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          quality={75}
          className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {item.collectionPointId ? (
            <Badge variant="yuzu" className="backdrop-blur">
              {collectionPointLabel(item.collectionPointId)} only
            </Badge>
          ) : null}
          {item.dietary.slice(0, 2).map((tag) => (
            <Badge
              key={tag}
              variant={tag === "vegan" ? "sage" : dark ? "dark" : "default"}
              className="backdrop-blur"
            >
              {tag === "vegan" ? (
                <Leaf className="size-2.5" aria-hidden="true" />
              ) : null}
              {dietLabel(tag)}
            </Badge>
          ))}
        </div>
        <span
          className={cn(
            "absolute bottom-3 right-3 rounded-full px-3 py-1.5 text-xs font-bold tabular-nums shadow-sm",
            dark ? "bg-yuzu text-sumi" : "bg-rice text-sumi",
          )}
        >
          {formatPrice(item.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p
              className={cn(
                "text-[0.6rem] font-bold uppercase tracking-[0.18em]",
                dark ? "text-rice/40" : "text-sumi/40",
              )}
            >
              {categoryLabel(item.category)}
            </p>
            <h3
              className={cn(
                "mt-1.5 text-[1.4rem] leading-tight",
                dark ? "text-rice" : "text-sumi",
              )}
            >
              {item.name}
            </h3>
            {item.jpName ? (
              <p
                className={cn(
                  "mt-0.5 font-sans text-[11px] tracking-wide",
                  dark ? "text-rice/35" : "text-sumi/35",
                )}
              >
                {item.jpName}
              </p>
            ) : null}
          </div>
        </div>
        <p
          className={cn(
            "mt-3 flex-1 text-[0.82rem] leading-6",
            dark ? "text-rice/60" : "text-sumi/60",
          )}
        >
          {item.description}
        </p>
        <div
          className={cn(
            "mt-4 border-t pt-3.5",
            dark ? "border-rice/10" : "border-sumi/10",
          )}
        >
          <p
            className={cn(
              "line-clamp-2 text-[10px] leading-4",
              dark ? "text-rice/35" : "text-sumi/40",
            )}
          >
            <span className="font-semibold">Allergens:</span>{" "}
            {item.allergens.length > 0 ? item.allergens.join(", ") : "None declared"}
          </p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <a
              href="/allergens"
              className={cn(
                "text-[11px] font-semibold underline-offset-4 hover:underline",
                dark ? "text-rice/60" : "text-sumi/55",
              )}
            >
              Allergen guide
            </a>
            <AddToCartButton
              item={item}
              variant={dark ? "outline" : "compact"}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

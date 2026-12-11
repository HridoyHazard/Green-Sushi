"use client";

import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MenuItemData } from "@/lib/types";

export function AddToCartButton({
  item,
  variant = "compact",
  className,
}: {
  item: MenuItemData;
  variant?: "compact" | "outline" | "light";
  className?: string;
}) {
  const { addItem, setOpen } = useCart();

  return (
    <button
      type="button"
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
          collectionPointId: item.collectionPointId || undefined,
          category: item.category,
        });
        toast.success(`${item.name} added`, {
          description: "Your box is waiting at checkout.",
          action: {
            label: "View basket",
            onClick: () => setOpen(true),
          },
        });
      }}
      aria-label={`Add ${item.name} to basket`}
      className={cn(
        buttonVariants({
          variant: variant === "light" ? "light" : "default",
          size: "sm",
          className: cn(
            "h-9 rounded-full px-4",
            variant === "outline" &&
              "border border-rice/25 bg-transparent text-rice hover:bg-rice hover:text-sumi",
            className,
          ),
        }),
      )}
    >
      <Plus aria-hidden="true" />
      Add
    </button>
  );
}

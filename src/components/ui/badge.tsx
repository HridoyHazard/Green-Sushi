import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none",
  {
    variants: {
      variant: {
        default: "border-forest/15 bg-forest/8 text-forest",
        // For badges laid over photography: the tinted variants are near-transparent,
        // so their contrast depends on whatever image sits behind them.
        overlay: "border-sumi/10 bg-rice/95 text-sumi shadow-sm",
        outline: "border-sumi/15 bg-transparent text-sumi/75",
        yuzu: "border-yuzu/50 bg-yuzu/25 text-[#6b5519]",
        sage: "border-sage/40 bg-sage/20 text-forest",
        shiso: "border-shiso/20 bg-shiso/10 text-shiso",
        dark: "border-rice/15 bg-rice/10 text-rice",
        success: "border-[#5d7f5a]/20 bg-[#5d7f5a]/12 text-[#3f613c]",
        muted: "border-sumi/10 bg-sumi/5 text-sumi/55",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

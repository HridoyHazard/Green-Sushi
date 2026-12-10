import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-rice [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-forest text-rice shadow-sm hover:bg-sumi hover:shadow-md active:scale-[0.99]",
        yuzu: "bg-yuzu text-sumi shadow-sm hover:bg-[#e9cd80] active:scale-[0.99]",
        outline:
          "border border-sumi/20 bg-transparent text-sumi hover:border-forest hover:bg-forest hover:text-rice",
        light:
          "bg-rice text-sumi shadow-sm hover:bg-yuzu active:scale-[0.99]",
        ghost: "text-sumi hover:bg-sumi/5",
        link: "text-forest underline-offset-4 hover:underline",
        destructive:
          "bg-shiso text-white shadow-sm hover:bg-[#a54c34] active:scale-[0.99]",
      },
      size: {
        sm: "h-9 px-4 text-xs [&_svg]:size-3.5",
        default: "h-11 px-6 text-sm [&_svg]:size-4",
        lg: "h-13 px-7 text-sm sm:text-base [&_svg]:size-4",
        icon: "size-11 p-0 [&_svg]:size-4",
        "icon-sm": "size-9 p-0 [&_svg]:size-3.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

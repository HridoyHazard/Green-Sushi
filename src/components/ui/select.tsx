import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Select({
  className,
  children,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select
        className={cn(
          "h-11 w-full appearance-none rounded-xl border border-sumi/15 bg-white/55 px-3.5 pr-9 text-sm font-medium text-sumi transition focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/10 disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-sumi/45"
      />
    </span>
  );
}

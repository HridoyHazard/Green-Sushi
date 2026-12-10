import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-32 w-full rounded-xl border border-sumi/15 bg-white/55 px-4 py-3 text-sm leading-6 text-sumi shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition placeholder:text-sumi/40 focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/10 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-shiso aria-invalid:ring-shiso/10",
        className,
      )}
      {...props}
    />
  );
}

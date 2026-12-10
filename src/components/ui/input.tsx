import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-12 w-full rounded-xl border border-sumi/15 bg-white/55 px-4 py-2 text-sm text-sumi shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition placeholder:text-sumi/40 focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/10 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-shiso aria-invalid:ring-shiso/10",
        className,
      )}
      {...props}
    />
  );
}

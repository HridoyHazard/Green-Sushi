import { Leaf } from "lucide-react";
import { cn } from "@/lib/utils";

export function Marquee({
  items,
  className,
  dark = false,
}: {
  items: string[];
  className?: string;
  dark?: boolean;
}) {
  const row = [...items, ...items];
  return (
    <div
      className={cn(
        "group relative flex overflow-hidden border-y py-3.5",
        dark
          ? "border-rice/10 bg-sumi text-rice"
          : "border-sumi/10 bg-washi text-sumi",
        className,
      )}
    >
      <div className="flex min-w-max animate-marquee items-center gap-8 pr-8 group-hover:[animation-play-state:paused]">
        {row.map((item, index) => (
          <span
            key={`${item}-${index}`}
            className="flex items-center gap-8 text-[0.68rem] font-semibold uppercase tracking-[0.18em]"
          >
            {item}
            <Leaf
              aria-hidden="true"
              className={cn("size-3", dark ? "text-yuzu" : "text-moss")}
            />
          </span>
        ))}
      </div>
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r to-transparent",
          dark ? "from-sumi" : "from-rice",
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l",
          dark ? "from-sumi to-transparent" : "from-rice to-transparent",
        )}
      />
    </div>
  );
}

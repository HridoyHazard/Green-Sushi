import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function FaqList({
  items,
  className,
}: {
  items: { question: string; answer: string }[];
  className?: string;
}) {
  return (
    <div className={cn("divide-y divide-sumi/10 border-y border-sumi/10", className)}>
      {items.map((item, index) => (
        <details key={item.question} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-left [&::-webkit-details-marker]:hidden">
            <span className="flex items-baseline gap-4">
              <span className="text-[10px] font-bold tabular-nums tracking-widest text-sumi/30">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-display text-lg leading-snug sm:text-xl">
                {item.question}
              </span>
            </span>
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-sumi/15 text-sumi/60 transition group-open:rotate-45 group-open:border-forest group-open:bg-forest group-open:text-rice">
              <Plus className="size-3.5" aria-hidden="true" />
            </span>
          </summary>
          <div className="pb-6 pl-8 pr-10 text-sm leading-6 text-sumi/60">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}

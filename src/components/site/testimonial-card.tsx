import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Stars } from "@/components/ui/stars";
import type { TestimonialData } from "@/lib/types";
import { cn, getInitials } from "@/lib/utils";

export function TestimonialCard({
  testimonial,
  className,
}: {
  testimonial: TestimonialData;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        "flex h-full flex-col rounded-[1.75rem] border border-sumi/10 bg-rice/70 p-6 sm:p-7",
        className,
      )}
    >
      {testimonial.imageUrl ? (
        <div className="relative mb-4 aspect-[16/9] overflow-hidden rounded-xl bg-mist">
          {/* Hosted by the reviewer; loaded directly, not through the optimizer. */}
          <Image
            src={testimonial.imageUrl}
            alt={
              testimonial.dish
                ? `Photo of ${testimonial.dish}`
                : "Customer photo"
            }
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            unoptimized
            className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:hover:scale-105"
          />
        </div>
      ) : null}
      <div className="flex items-center justify-between gap-3">
        <Stars rating={testimonial.rating} />
        {testimonial.pilot ? (
          <Badge variant="yuzu">Pilot feedback</Badge>
        ) : null}
      </div>
      <blockquote className="mt-5 flex-1 font-display text-lg leading-7 tracking-[-0.01em] text-sumi/85">
        “{testimonial.quote}”
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-sumi/10 pt-4">
        <span className="flex size-9 items-center justify-center rounded-full bg-forest font-display text-xs font-semibold text-rice">
          {getInitials(testimonial.name)}
        </span>
        <span>
          <span className="block text-xs font-semibold">{testimonial.name}</span>
          <span className="block text-[10px] text-sumi/45">
            {testimonial.location}
            {testimonial.dish ? ` · on ${testimonial.dish}` : ""}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

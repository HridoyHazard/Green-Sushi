import type { ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function PageHero({
  label,
  title,
  intro,
  image,
  imageAlt,
  compact = false,
  children,
}: {
  label: string;
  title: ReactNode;
  intro?: string;
  image?: string;
  imageAlt?: string;
  compact?: boolean;
  children?: ReactNode;
}) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-b border-sumi/10 texture-washi",
        compact ? "py-14 sm:py-16" : "py-16 sm:py-24",
      )}
    >
      <div className="container-page">
        <div
          className={cn(
            "grid items-end gap-10",
            image ? "lg:grid-cols-[1.15fr_0.85fr]" : "max-w-4xl",
          )}
        >
          <div>
            <p className="rule-label">{label}</p>
            <h1 className="mt-5 max-w-3xl text-balance font-display text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
              {title}
            </h1>
            {intro ? (
              <p className="mt-6 max-w-xl text-base leading-7 text-sumi/65 sm:text-lg sm:leading-8">
                {intro}
              </p>
            ) : null}
            {children ? <div className="mt-8">{children}</div> : null}
          </div>
          {image ? (
            <div className="group relative aspect-[4/3] overflow-hidden rounded-[2rem] rounded-tr-[5rem] border border-sumi/10 bg-mist shadow-xl shadow-sumi/5 lg:aspect-[5/4]">
              <Image
                src={image}
                alt={imageAlt || ""}
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105"
                quality={75}
              />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

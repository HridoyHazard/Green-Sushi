import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Camera } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { buttonVariants } from "@/components/ui/button";
import { GALLERY } from "@/lib/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "A look at the sushi, the kitchen and the packaging at Green Sushi.",
  alternates: { canonical: "/gallery" },
};

const spanClass: Record<(typeof GALLERY)[number]["span"], string> = {
  big: "sm:col-span-2 sm:row-span-2",
  wide: "sm:col-span-2",
  normal: "",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        label="Gallery"
        title={
          <>
            The kitchen,
            <br />
            <em className="text-moss">the food, the box.</em>
          </>
        }
        intro="Real plates from the bench, packed the way it actually leaves the kitchen. Photography is representative of the menu style and packaging approach."
        compact
      >
        <p className="flex items-center gap-2 text-[11px] font-semibold text-sumi/45">
          <Camera className="size-3.5 text-moss" aria-hidden="true" />
          Food photography via Unsplash, styled to the Green Sushi menu.
        </p>
      </PageHero>

      <section className="bg-rice py-10 sm:py-14">
        <div className="container-page">
          <div className="grid auto-rows-[13rem] grid-cols-1 gap-4 sm:grid-cols-2 sm:auto-rows-[15rem] lg:grid-cols-4">
            {GALLERY.map((image, index) => (
              <Reveal
                key={`${image.src}-${index}`}
                delay={Math.min(index * 0.03, 0.24)}
                className={cn("relative", spanClass[image.span])}
              >
                <figure className="group relative h-full overflow-hidden rounded-2xl border border-sumi/10 bg-mist">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    preload={index === 0}
                    fetchPriority={index === 0 ? "high" : undefined}
                    sizes={
                      image.span === "normal"
                        ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        : "(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 50vw"
                    }
                    className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-110"
                    quality={75}
                  />
                  {/* Caption is always visible: group-hover never fires on touch,
                      so hiding it left every caption unreachable on phones. */}
                  <div className="absolute inset-0 bg-gradient-to-t from-sumi/70 via-transparent to-transparent" />
                  <figcaption
                    className={cn(
                      "absolute inset-x-0 bottom-0 p-4 text-xs font-semibold text-rice",
                      image.span === "big" && "sm:p-5 sm:text-sm",
                    )}
                  >
                    {image.caption}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-5 rounded-[1.75rem] border border-sumi/10 bg-washi/50 px-6 py-7 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-2xl">Taste it in person.</h2>
              <p className="mt-1 text-sm text-sumi/55">
                Collection points across the UK, or local delivery.
              </p>
            </div>
            <Link href="/menu" className={buttonVariants()}>
              Order something
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { COLLECTION_POINTS, COLLECTION_POINT_DETAILS } from "@/lib/constants";
import { getSiteContent } from "@/lib/data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Collection points",
  description:
    "Collect Green Sushi in person at points in London, Birmingham, Manchester, Leeds, Bristol and Glasgow.",
  alternates: { canonical: "/collection-points" },
};

export const revalidate = 300;

export default async function CollectionPointsPage() {
  const content = await getSiteContent();

  return (
    <>
      <PageHero
        label="Collection points"
        title={
          <>
            Pick up
            <br />
            <em className="text-moss">near you.</em>
          </>
        }
        intro="Six collection points across the UK. Choose yours at checkout, order ahead, and your box is waiting — packed without single-use plastic."
        compact
      >
        <Badge variant="sage">London · Birmingham · Manchester · Leeds · Bristol · Glasgow</Badge>
      </PageHero>

      <section className="bg-rice py-12 sm:py-16">
        <div className="container-page grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {COLLECTION_POINTS.map((point, index) => {
            const details = COLLECTION_POINT_DETAILS[point.id];
            return (
              <Reveal key={point.id} delay={index * 0.05}>
                <article className="flex h-full flex-col rounded-[1.75rem] border border-sumi/10 bg-rice/70 p-6 transition hover:-translate-y-1 hover:border-forest/20 hover:shadow-[0_24px_60px_-40px_rgba(18,33,27,0.45)]">
                  <span className="flex size-11 items-center justify-center rounded-full bg-sage/25 text-forest">
                    <MapPin className="size-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-4 font-display text-3xl">{point.label}</h2>
                  <p className="mt-3 flex-1 text-sm leading-6 text-sumi/60">
                    {details.blurb}
                  </p>
                  <p className="mt-4 text-xs leading-5 text-sumi/50">
                    <span className="font-semibold text-sumi">Nearby: </span>
                    {details.nearby}
                  </p>
                  <Link
                    href={`/collection-points/${point.id}`}
                    className={cn(
                      buttonVariants({ variant: "outline" }),
                      "mt-5",
                    )}
                  >
                    Visit the {point.label} point
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="container-page mt-10">
          <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/50 p-6">
            <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-moss">
              <Clock className="size-3.5" aria-hidden="true" /> Collection hours
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-1.5 text-sm text-sumi/65">
              {content.openingHours.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] leading-5 text-sumi/45">
              {content.deliveryNote} Each point also has its own roll, only
              available for collection there.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

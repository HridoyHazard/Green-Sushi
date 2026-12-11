import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import {
  COLLECTION_POINTS,
  COLLECTION_POINT_DETAILS,
  type CollectionPointId,
} from "@/lib/constants";
import { getMenuItems, getSiteContent } from "@/lib/data";

export const revalidate = 300;

export function generateStaticParams() {
  return COLLECTION_POINTS.map((point) => ({ id: point.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const point = COLLECTION_POINTS.find((entry) => entry.id === id);
  if (!point) notFound();
  return {
    title: `${point.label} collection point`,
    description: `Collect Green Sushi in ${point.label}: hours, the ${point.label}-only roll and how pickup works.`,
    alternates: { canonical: `/collection-points/${point.id}` },
  };
}

export default async function CollectionPointPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const point = COLLECTION_POINTS.find((entry) => entry.id === id);
  if (!point) notFound();

  const details = COLLECTION_POINT_DETAILS[point.id as CollectionPointId];
  const [content, items] = await Promise.all([
    getSiteContent(),
    getMenuItems(),
  ]);
  const cityRoll = items.find(
    (item) => item.collectionPointId === point.id,
  );

  return (
    <>
      <PageHero
        label="Collection point"
        title={
          <>
            Collect in
            <br />
            <em className="text-moss">{point.label}.</em>
          </>
        }
        intro={details.blurb}
        compact
      >
        <Badge variant="sage">
          <MapPin className="size-3" aria-hidden="true" />
          {point.label} collection point
        </Badge>
      </PageHero>

      <section className="bg-rice py-12 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal className="space-y-5">
            <div className="rounded-[1.75rem] border border-sumi/10 bg-forest p-6 text-rice sm:p-7">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-yuzu">
                Find us
              </p>
              <p className="mt-4 text-sm leading-6">
                <span className="block font-semibold">
                  Green Sushi — {point.label}
                </span>
                <span className="mt-1 block text-xs text-rice/55">
                  The exact door is confirmed with your order. Choose “
                  {point.label}” as your collection point at checkout and
                  bring your order number.
                </span>
              </p>
              <p className="mt-4 border-t border-rice/10 pt-4 text-sm leading-6 text-rice/70">
                <span className="font-semibold text-rice">Nearby: </span>
                {details.nearby}
              </p>
            </div>

            <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/50 p-6">
              <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-moss">
                <Clock className="size-3.5" aria-hidden="true" /> Pickup hours
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-sumi/65">
                {content.openingHours.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="mt-4 text-[11px] leading-5 text-sumi/45">
                Order at least 30 minutes ahead at busy times. Larger platters
                need a day’s notice.
              </p>
            </div>

            <Link
              href="/menu"
              className={buttonVariants({ className: "w-full sm:w-auto" })}
            >
              Order for {point.label} collection
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </Reveal>

          <Reveal delay={0.08}>
            {cityRoll ? (
              <>
                <p className="rule-label">Only at this point</p>
                <h2 className="mt-3 font-display text-3xl tracking-tight">
                  The {point.label} roll.
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-sumi/55">
                  One local roll per collection point. It can only be ordered
                  for collection at {point.label} — it keeps its little bit of
                  scarcity, and the rest of the menu travels everywhere.
                </p>
                <div className="mt-6 max-w-md">
                  <MenuItemCard item={cityRoll} />
                </div>
              </>
            ) : (
              <>
                <p className="rule-label">The full menu</p>
                <h2 className="mt-3 font-display text-3xl tracking-tight">
                  Made to order, picked up here.
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-sumi/55">
                  The whole menu is available for collection at {point.label}.
                  Add your box, choose {point.label} at checkout, and bring
                  your order number.
                </p>
              </>
            )}
          </Reveal>
        </div>
      </section>
    </>
  );
}

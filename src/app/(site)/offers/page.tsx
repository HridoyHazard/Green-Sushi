import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Bike,
  GraduationCap,
  Leaf,
  Sparkles,
  Users,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { GroupPlanner } from "@/components/offers/group-planner";
import { getMenuItems, getSiteContent } from "@/lib/data";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Offers",
  description:
    "Student discount, free local delivery and group platter offers at Green Sushi.",
  alternates: { canonical: "/offers" },
};

export const revalidate = 300;

export default async function OffersPage() {
  const content = await getSiteContent();
  const bundles = (await getMenuItems()).filter(
    (item) => item.category === "bundles",
  );

  return (
    <>
      <PageHero
        label="Offers"
        title={
          <>
            Good sushi,
            <br />
            <em className="text-moss">less spent.</em>
          </>
        }
        intro="No loyalty schemes to download and no app to install. Just a student code, a free delivery threshold and sensible group pricing."
        compact
      />

      <section className="bg-rice py-12 sm:py-16">
        <div className="container-page grid gap-6 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <article className="relative h-full overflow-hidden rounded-[2rem] bg-yuzu p-7 sm:p-10">
              <GraduationCap
                className="absolute -right-6 -top-6 size-40 text-sumi/[0.06]"
                aria-hidden="true"
              />
              <Badge variant="default">Most popular</Badge>
              <p className="mt-6 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-sumi/50">
                Students & apprentices
              </p>
              <h2 className="mt-2 font-display text-4xl leading-[0.98] tracking-[-0.04em] sm:text-5xl">
                {content.studentDiscount}% off food,
                <br />
                every order.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-sumi/65">
                Enter the code at checkout and keep your student ID with you at
                collection or delivery. Valid on food only, not delivery fees.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="rounded-full border-2 border-dashed border-sumi/25 bg-rice/60 px-5 py-2.5 font-mono text-lg font-bold tracking-[0.16em]">
                  {content.studentCode}
                </span>
                <Link href="/menu" className={buttonVariants()}>
                  Use it now
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-4 text-[10px] text-sumi/45">
                One code per order. Cannot be combined with other discounts.
              </p>
            </article>
          </Reveal>

          <div className="grid gap-6">
            <Reveal delay={0.06}>
              <article className="h-full rounded-[2rem] border border-sumi/10 bg-washi/55 p-6">
                <Bike className="size-6 text-moss" aria-hidden="true" />
                <h2 className="mt-4 font-display text-2xl">Free delivery</h2>
                <p className="mt-2 text-sm leading-6 text-sumi/60">
                  Local delivery is free on food orders over{" "}
                  {formatPrice(content.freeDeliveryThreshold)}. Below that it is{" "}
                  {formatPrice(content.deliveryFee)}.
                </p>
                <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-sumi/35">
                  UK-wide · minimum {formatPrice(content.minimumOrder)}
                </p>
              </article>
            </Reveal>
            <Reveal delay={0.1}>
              <article className="h-full rounded-[2rem] border border-sumi/10 bg-forest p-6 text-rice">
                <Users className="size-6 text-yuzu" aria-hidden="true" />
                <h2 className="mt-4 font-display text-2xl">Group platters</h2>
                <p className="mt-2 text-sm leading-6 text-rice/60">
                  Ordering for a flat, office or society? Platters for 2–10 people
                  are on the menu, with 24 hours&apos; notice for larger groups.
                </p>
                <Link
                  href="/contact"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-yuzu link-underline"
                >
                  Ask about catering
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </article>
            </Reveal>
          </div>

          <Reveal delay={0.04}>
            <article className="h-full rounded-[2rem] border border-sumi/10 bg-rice/70 p-6">
              <Sparkles className="size-6 text-shiso" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl">Kitchen specials</h2>
              <p className="mt-2 text-sm leading-6 text-sumi/60">
                The kitchen lists a daily special when a delivery lands well. It is
                usually the best value on the board — ask on the day.
              </p>
              <Link
                href="/menu"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest link-underline"
              >
                See today&apos;s menu
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </article>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-2">
            <article className="flex h-full flex-col justify-between gap-6 rounded-[2rem] border border-sumi/10 bg-washi/55 p-6 sm:flex-row sm:items-center">
              <div>
                <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-moss">
                  <Leaf className="size-3.5" aria-hidden="true" /> Always included
                </p>
                <h2 className="mt-2 font-display text-2xl">
                  Plastic-free packaging, no surcharge.
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-sumi/60">
                  Eco packaging is the default, not an upsell. Paper, card and
                  compostable materials on every order.
                </p>
              </div>
              <Link
                href="/sustainability"
                className={buttonVariants({ variant: "outline", className: "shrink-0" })}
              >
                Our promise
              </Link>
            </article>
          </Reveal>
        </div>

        <div className="container-page mt-10">
          <GroupPlanner bundles={bundles} />
        </div>

        <div className="container-page mt-10">
          <p className="rounded-xl bg-sage/15 px-5 py-4 text-[11px] leading-5 text-sumi/55">
            Offers are applied at checkout and validated by the kitchen. Discounts
            apply to food subtotals only. The student code is intended for current
            students; we may ask to see ID. Offers can change without notice.
          </p>
        </div>
      </section>
    </>
  );
}

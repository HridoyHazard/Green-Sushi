import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Bike,
  Check,
  Leaf,
  Package,
  Recycle,
  Sprout,
  X,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SUSTAINABILITY_PILLARS } from "@/lib/content";
import { getSustainabilityStats } from "@/lib/data";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Sustainability",
  description:
    "How Green Sushi reduces plastic, food waste and delivery emissions — including the parts we have not solved yet.",
  alternates: { canonical: "/sustainability" },
};

const PACKAGING = [
  { item: "Takeaway boxes", choice: "FSC-certified card", status: "ok" },
  { item: "Soy sauce", choice: "Paper sachets", status: "ok" },
  { item: "Chopsticks", choice: "Bamboo, paper wrapped", status: "ok" },
  { item: "Bags", choice: "Paper, no plastic liner", status: "ok" },
  { item: "Tape & labels", choice: "Paper tape, recyclable labels", status: "ok" },
  { item: "Delivery lids", choice: "Compostable fibre", status: "ok" },
  { item: "Fish sourcing", choice: "Not yet fully certified", status: "partial" },
] as const;

const NOT_YET = [
  "Not every fish supplier is MSC-certified yet. We are moving the menu toward certified and responsibly farmed sources as volume allows.",
  "Delivery is currently by car. E-bike delivery is planned once the delivery radius and order volume justify it.",
  "We do not publish a full carbon audit. We track packaging, waste and stock, and will publish real numbers when they are reliable rather than guesses.",
];

export default async function SustainabilityPage() {
  const stats = await getSustainabilityStats();

  return (
    <>
      <PageHero
        label="Sustainability"
        title={
          <>
            Less plastic.
            <br />
            <em className="text-moss">Fewer excuses.</em>
          </>
        }
        intro="Eco-friendly is not a sticker on the box. It is a set of decisions about how we buy, prep, pack and deliver — and being honest about the parts still in progress."
        image="/images/nigiri-box.jpg"
        imageAlt="Sushi packed neatly into a paper takeaway box"
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="sage">
            <Leaf className="size-3" aria-hidden="true" /> Plastic-free packaging
          </Badge>
          <Badge variant="yuzu">
            <Recycle className="size-3" aria-hidden="true" /> Made to order
          </Badge>
          <Badge variant="outline">
            <Sprout className="size-3" aria-hidden="true" /> SDG 12 & 13
          </Badge>
        </div>
      </PageHero>

      <section className="bg-rice py-16 sm:py-24">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <p className="rule-label">The stated goals</p>
            <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
              Two global goals,
              <br />
              <em className="text-moss">one small kitchen.</em>
            </h2>
          </Reveal>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {SUSTAINABILITY_PILLARS.map((pillar, index) => (
              <Reveal key={pillar.sdg} delay={index * 0.06}>
                <div className="flex h-full gap-5 rounded-[1.75rem] border border-sumi/10 bg-washi/45 p-6 sm:p-8">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-forest/20 font-display text-xl font-semibold text-forest">
                    {pillar.sdg}
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sumi/35">
                      UN Sustainable Development Goal {pillar.sdg}
                    </p>
                    <h3 className="mt-2 font-display text-2xl">{pillar.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-sumi/60">
                      {pillar.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="grain border-y border-sumi/10 bg-forest py-16 text-rice sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-20">
          <Reveal className="relative">
            <div className="group relative aspect-square overflow-hidden rounded-[2rem] rounded-bl-[6rem] border border-rice/10">
              <Image
                src="/images/sushi-tray.jpg"
                alt="A paper tray of sushi rolls ready for delivery"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105"
                quality={75}
              />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-yuzu">
              <Package className="size-3" aria-hidden="true" /> In the box
            </p>
            <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
              What your order
              <br />
              <em className="text-yuzu">arrives in.</em>
            </h2>
            <ul className="mt-8 divide-y divide-rice/10 border-y border-rice/10">
              {PACKAGING.map((row) => (
                <li
                  key={row.item}
                  className="flex items-center justify-between gap-4 py-3.5 text-sm"
                >
                  <span className="text-rice/55">{row.item}</span>
                  <span className="flex items-center gap-2 text-right font-semibold">
                    {row.choice}
                    {row.status === "ok" ? (
                      <Check className="size-4 text-yuzu" aria-hidden="true" />
                    ) : (
                      <span className="rounded-full bg-rice/10 px-2 py-0.5 text-[9px] uppercase tracking-wider text-rice/55">
                        In progress
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] leading-5 text-rice/40">
              If a supplier sends plastic, we say so and change it. No green
              claims without a change behind them.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="bg-rice py-16 sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="rule-label">Not solved yet</p>
            <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
              The honest list.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-sumi/60">
              Sustainability pages that claim everything is perfect are not
              useful. Here is what still needs work.
            </p>
            <ul className="mt-7 space-y-4">
              {NOT_YET.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-7 text-sumi/60">
                  <X className="mt-1.5 size-3.5 shrink-0 text-shiso" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/50 p-6 sm:p-8">
              <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-moss">
                <Bike className="size-3.5" aria-hidden="true" /> Delivery, better
              </p>
              <h3 className="mt-3 font-display text-2xl">
                Fewer, fuller journeys.
              </h3>
              <p className="mt-3 text-sm leading-7 text-sumi/60">
                Deliveries are grouped by area and time slot instead of sent one
                by one. Collection is always the lowest-impact option — and it is
                free.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-forest p-4 text-rice">
                  <p className="font-display text-3xl">{stats.boxesServed}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-rice/50">
                    boxes served, packed plastic-free
                  </p>
                </div>
                <div className="rounded-xl border border-sumi/10 bg-rice p-4">
                  <p className="font-display text-3xl">
                    {stats.collectionShare}%
                  </p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-sumi/45">
                    collected in person
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-sumi/60">
                Packaging returned so far:{" "}
                <span className="font-bold text-forest">
                  {stats.packagingReturned}
                </span>
                . Bring your box back quoting your order number and
                we&apos;ll log it for reuse or recycling where the material
                allows.
              </p>
              <p className="mt-2 text-[11px] leading-5 text-sumi/45">
                Live from your orders — cancelled orders aren&apos;t counted.
                Small numbers are fine: we&apos;d rather publish real ones
                than impressive ones.
              </p>
              <Link
                href="/contact"
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-forest link-underline"
              >
                Ask us a sustainability question
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-sumi/10 bg-yuzu py-14">
        <div className="container-page flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-sumi/50">
              Vote with your lunch
            </p>
            <h2 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
              Order the version with less waste.
            </h2>
          </div>
          <Link href="/menu" className={buttonVariants({ className: "shrink-0" })}>
            Explore the menu
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}

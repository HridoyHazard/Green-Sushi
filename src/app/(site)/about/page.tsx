import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Leaf, Recycle, Sprout } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { TEAM, VALUES } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Green Sushi is a small-batch sushi kitchen built around fresh food, fair prices and packaging that leaves nothing behind — serving collection points across the UK.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        label="Our story"
        title={
          <>
            A small kitchen
            <br />
            with a <em className="text-moss">lighter footprint.</em>
          </>
        }
        intro="Green Sushi began as a simple frustration: good sushi, buried in plastic, with more left over than sold. We built the opposite — a tight menu, made to order, packed in paper and card."
        image="/images/kitchen.jpg"
        imageAlt="Chefs preparing sushi behind the counter of a small kitchen"
      />

      <section className="bg-rice py-16 sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
          <Reveal>
            <p className="rule-label">Why we exist</p>
            <h2 className="mt-5 font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
              Good food should not cost the earth.
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-7 text-sumi/60 sm:text-base sm:leading-8">
              <p>
                The UK has a growing appetite for sushi, but too much of it
                arrives in a stack of single-use plastic and tastes like it was
                made hours ago. For students and young professionals, the choice
                is often between something cheap and something worth eating.
              </p>
              <p>
                Green Sushi is our answer: a compact menu of nigiri, maki,
                sashimi and plant-based rolls, prepped in small batches against
                real orders. Rice is seasoned through the day. Fish is cut to
                order. Packaging is paper, card or compostable.
              </p>
              <p>
                It is not a grand chain or a pretend eco-brand. It is a small
                kitchen trying to do the basics properly — and to be
                honest when it falls short.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/menu" className={buttonVariants()}>
                See the menu
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <Link
                href="/sustainability"
                className={buttonVariants({ variant: "outline" })}
              >
                Our sustainability promise
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="relative">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] rounded-tr-[6rem] border border-sumi/10">
              <Image
                src="/images/held-nigiri.jpg"
                alt="A chef placing a piece of nigiri with chopsticks"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105"
                quality={75}
              />
            </div>
            <div className="absolute -bottom-6 left-4 max-w-[15rem] rounded-2xl border border-sumi/10 bg-rice p-5 shadow-xl sm:left-8">
              <p className="font-display text-xl leading-tight">
                “If it would not pass the counter check, it does not go in the
                box.”
              </p>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-sumi/40">
                The sushi bench
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-sumi/10 bg-forest py-16 text-rice sm:py-20">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-yuzu">
              How we work
            </p>
            <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
              Three rules, every day.
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {VALUES.map((value, index) => (
              <Reveal key={value.number} delay={index * 0.06}>
                <div className="h-full rounded-2xl border border-rice/10 bg-rice/[0.04] p-6">
                  <span className="text-[11px] font-bold tracking-widest text-yuzu">
                    {value.number}
                  </span>
                  <h3 className="mt-4 font-display text-2xl leading-tight">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-rice/60">
                    {value.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="texture-washi py-16 sm:py-24">
        <div className="container-page">
          <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="rule-label">Who does what</p>
              <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
                A small team,
                <br />
                <em className="text-moss">on purpose.</em>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-sumi/55">
              Phase one keeps the team lean: kitchen, counter and a little
              digital work. No layers of management between you and the food.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {TEAM.map((person, index) => (
              <Reveal key={person.role} delay={index * 0.06}>
                <div className="h-full rounded-2xl border border-sumi/10 bg-rice/70 p-6">
                  <Badge variant="outline">{person.role}</Badge>
                  <h3 className="mt-4 font-display text-2xl">{person.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-sumi/55">
                    {person.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 grid gap-4 rounded-2xl border border-sumi/10 bg-rice/60 p-6 sm:grid-cols-3">
            {[
              {
                icon: Leaf,
                title: "Made to order",
                body: "Less waste, better texture, no sad lunchtime leftovers.",
              },
              {
                icon: Recycle,
                title: "Paper, not plastic",
                body: "Boxes, bags and cutlery chosen to break down, not linger.",
              },
              {
                icon: Sprout,
                title: "Plant-based progress",
                body: "Vegan dishes designed properly, not added as a token.",
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-3">
                <item.icon className="mt-0.5 size-4 shrink-0 text-moss" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold">{item.title}</p>
                  <p className="mt-0.5 text-[11px] leading-5 text-sumi/50">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-rice py-16 sm:py-20">
        <div className="container-page flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-sumi px-6 py-10 text-rice sm:flex-row sm:items-center sm:px-10">
          <div>
            <h2 className="font-display text-3xl leading-tight sm:text-4xl">
              Come hungry. Leave lighter.
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-rice/55">
              Collection points across the UK, or local delivery. The menu changes with what
              the kitchen can do well that week.
            </p>
          </div>
          <Link
            href="/menu"
            className={buttonVariants({ variant: "yuzu", className: "shrink-0" })}
          >
            Order now
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}

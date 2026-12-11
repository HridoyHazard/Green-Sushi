import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Leaf,
  Sprout,
  UtensilsCrossed,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { Marquee } from "@/components/brand/marquee";
import { RotatingStamp } from "@/components/brand/rotating-stamp";
import { DailySpecialBanner } from "@/components/menu/daily-special-banner";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { FaqList } from "@/components/site/faq-list";
import { TestimonialCard } from "@/components/site/testimonial-card";
import { FAQS, SUSTAINABILITY_PILLARS, VALUES } from "@/lib/content";
import { getCurrentCustomerSession } from "@/lib/auth";
import {
  getApprovedTestimonials,
  getCustomerProfile,
  getFeaturedMenuItems,
  getMenuItems,
  getSiteContent,
} from "@/lib/data";
import { isDefaultTaste, matchesTaste } from "@/lib/taste";
import { formatPrice } from "@/lib/utils";

export default async function HomePage() {
  const [content, featuredItems, testimonials] = await Promise.all([
    getSiteContent(),
    getFeaturedMenuItems(3),
    getApprovedTestimonials({ limit: 3 }),
  ]);

  const session = await getCurrentCustomerSession();
  const profile = session ? await getCustomerProfile(session.sub) : null;
  const dailySpecial =
    (await getMenuItems({ includeUnavailable: true })).find(
      (item) => item.dailySpecial,
    ) ?? null;
  const forYou =
    profile && !isDefaultTaste(profile.taste)
      ? (await getMenuItems())
          .filter((item) => matchesTaste(item, profile.taste))
          .slice(0, 3)
      : [];

  const heroItem = featuredItems[0];
  const [titleStart, ...titleRest] = content.heroTitle.split(",");
  const titleEnd = titleRest.join(",").trim();

  const schema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "Green Sushi",
    description: content.heroSubtitle,
    servesCuisine: ["Japanese", "Sushi", "Vegan"],
    priceRange: "££",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    email: content.email,
    telephone: content.phone,
    address: {
      "@type": "PostalAddress",
      addressCountry: "GB",
    },
    areaServed: { "@type": "Country", name: "United Kingdom" },
    hasMenu: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/menu`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-sumi/10 bg-rice">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-8 select-none font-display text-[20rem] leading-none text-forest/[0.035] sm:text-[30rem]"
        >
          緑
        </div>
        <div className="container-page relative grid gap-12 pb-16 pt-12 sm:pb-20 sm:pt-16 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:pb-24">
          <div className="relative z-10">
            <p className="flex items-center gap-2.5 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-moss">
              <span className="size-1.5 rounded-full bg-shiso" aria-hidden="true" />
              {content.heroEyebrow}
            </p>
            <h1 className="mt-6 max-w-2xl font-display text-[3.4rem] leading-[0.92] tracking-[-0.055em] sm:text-7xl lg:text-[5.4rem]">
              {titleStart}
              {titleEnd ? (
                <>
                  ,<br />
                  <em className="text-forest">{titleEnd}</em>
                </>
              ) : null}
            </h1>
            <p className="mt-7 max-w-lg text-[0.95rem] leading-7 text-sumi/60 sm:text-base sm:leading-8">
              {content.heroSubtitle}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/menu"
                className={buttonVariants({ size: "lg", className: "group" })}
              >
                Build your box
                <ArrowRight
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/sustainability"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                Our promise
              </Link>
            </div>

            <ul className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[11px] font-semibold text-sumi/50">
              {["Made to order", "Plastic-free packaging", "Vegan options"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-3 text-moss" aria-hidden="true" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-[34rem] lg:max-w-none">
            <div className="group relative ml-auto aspect-[4/5] w-[88%] overflow-hidden rounded-[2.5rem] rounded-tl-[8rem] border border-sumi/10 bg-mist shadow-[0_40px_80px_-50px_rgba(18,33,27,0.6)]">
              <Image
                src="/images/hero-nigiri.jpg"
                alt="A generous platter of freshly made sushi rolls topped with salmon, avocado and sesame"
                fill
                preload
                fetchPriority="high"
                sizes="(max-width: 1024px) 88vw, 42vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out motion-safe:group-hover:scale-105"
                quality={75}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-sumi/45 via-transparent to-transparent" />
              {heroItem ? (
                <Link
                  href="/menu"
                  className="group absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 rounded-2xl border border-white/30 bg-rice/90 p-3.5 backdrop-blur-md transition hover:bg-rice"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative size-11 overflow-hidden rounded-xl">
                      <Image
                        src={heroItem.image}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-110"
                      />
                    </div>
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-sumi/40">
                        Kitchen favourite
                      </p>
                      <p className="text-xs font-semibold">{heroItem.name}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold tabular-nums">
                    {formatPrice(heroItem.price)}
                  </span>
                </Link>
              ) : null}
            </div>

            <div className="group absolute -left-2 bottom-14 hidden w-40 overflow-hidden rounded-2xl border-4 border-rice shadow-2xl sm:block lg:-left-8 lg:w-44">
              <div className="relative aspect-square">
                <Image
                  src="/images/single-nigiri.jpg"
                  alt="A single salmon nigiri on bamboo chopsticks"
                  fill
                  sizes="176px"
                  className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105"
                  quality={75}
                />
              </div>
            </div>

            <RotatingStamp className="absolute -left-3 -top-6 lg:-left-8" />

            <span
              aria-hidden="true"
              className="jp-vertical absolute -right-1 top-8 hidden text-[11px] font-semibold text-forest/40 sm:block"
            >
              緑の寿司 · イギリス
            </span>
          </div>
        </div>
      </section>

      <Marquee
        items={[
          "Plastic-free by default",
          "Made after you order",
          "UK suppliers first",
          "E-bike delivery plans",
          "Vegan & gluten-free choices",
          "Small batches, less waste",
        ]}
      />

      {/* Story */}
      <section className="relative overflow-hidden bg-rice py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20">
          <Reveal className="relative">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-sumi/10">
              <Image
                src="/images/kitchen.jpg"
                alt="Chefs at work behind the counter of a small sushi kitchen"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105"
                quality={75}
              />
            </div>
            <div className="absolute -bottom-5 -right-3 w-44 rotate-2 rounded-2xl border border-sumi/10 bg-yuzu p-4 shadow-xl sm:-right-6 sm:w-52">
              <p className="font-display text-2xl leading-none tracking-tight">Small batch.</p>
              <p className="mt-1.5 text-[11px] leading-5 text-sumi/65">
                Nothing sits waiting. We prep against the day&apos;s real orders.
              </p>
            </div>
            <div className="absolute -left-4 top-8 hidden rounded-full border border-sumi/10 bg-rice px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-moss shadow-sm sm:block">
              Est. 2026 · Across the UK
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="rule-label">Our kitchen</p>
            <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl lg:text-[3.6rem]">
              Small batches.
              <br />
              <em className="text-moss">Nothing wasted.</em>
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-sumi/60 sm:text-base sm:leading-8">
              Green Sushi started with a simple frustration: good sushi, buried
              in plastic, with more left over than sold. So we built the opposite.
              A tight menu, prepped to order, packed in paper and card, and
              priced for a student night as readily as a Friday treat.
            </p>
            <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-sumi/10 bg-sumi/10 sm:grid-cols-3">
              {VALUES.map((value) => (
                <div key={value.number} className="bg-rice p-5">
                  <span className="text-[10px] font-bold tracking-widest text-sumi/25">
                    {value.number}
                  </span>
                  <h3 className="mt-3 font-sans text-sm font-bold">{value.title}</h3>
                  <p className="mt-2 text-[11px] leading-5 text-sumi/50">
                    {value.body}
                  </p>
                </div>
              ))}
            </div>
            <Link
              href="/about"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-forest link-underline"
            >
              Read the long version
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-sumi/10 bg-rice">
        <div className="container-page py-8">
          <DailySpecialBanner item={dailySpecial} />
        </div>
      </section>

      {/* For-you picks from the signed-in taste profile */}
      {forYou.length > 0 ? (
        <section className="border-t border-sumi/10 bg-washi/60 py-16 sm:py-20">
          <div className="container-page">
            <Reveal>
              <p className="rule-label">For your taste</p>
              <h2 className="mt-4 max-w-xl font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
                Picked for
                <br />
                <em className="text-moss">your taste.</em>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-sumi/60">
                From your saved taste profile on your account. Change it any
                time — the menu follows.
              </p>
            </Reveal>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {forYou.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.07}>
                  <MenuItemCard item={item} />
                </Reveal>
              ))}
            </div>
            <Link
              href="/account"
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-forest link-underline"
            >
              Edit your taste profile
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      ) : null}

      {/* Signature menu */}
      <section className="grain relative overflow-hidden bg-forest py-20 text-rice sm:py-28">
        <div className="container-page relative">
          <Reveal className="flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-yuzu">
                <Leaf className="size-3" aria-hidden="true" />
                From the counter
              </p>
              <h2 className="mt-4 max-w-lg font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
                The rolls people
                <br />
                <em className="text-yuzu">come back for.</em>
              </h2>
            </div>
            <Link
              href="/menu"
              className={buttonVariants({
                variant: "outline",
                className:
                  "self-start border-rice/25 text-rice hover:border-yuzu hover:bg-yuzu hover:text-sumi sm:self-auto",
              })}
            >
              See the full menu
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {featuredItems.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.07}>
                <MenuItemCard item={item} tone="dark" />
              </Reveal>
            ))}
          </div>

          <div className="mt-10 grid gap-4 border-t border-rice/10 pt-6 text-[11px] text-rice/45 sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <UtensilsCrossed className="size-3.5 text-yuzu" aria-hidden="true" />
              Allergens listed on every dish
            </p>
            <p className="flex items-center gap-2">
              <Sprout className="size-3.5 text-yuzu" aria-hidden="true" />
              Vegan options across the menu
            </p>
            <p className="flex items-center gap-2">
              <Leaf className="size-3.5 text-yuzu" aria-hidden="true" />
              Paper and compostable packaging only
            </p>
          </div>
        </div>
      </section>

      {/* Sustainability */}
      <section className="texture-washi relative overflow-hidden py-20 sm:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20">
          <Reveal>
            <p className="rule-label">Sustainability, in practice</p>
            <h2 className="mt-5 max-w-xl font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
              Less plastic.
              <br />
              <em className="text-moss">More thought.</em>
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-sumi/60 sm:text-base sm:leading-8">
              Eco-friendly is not a sticker we put on the box. It is a set of
              decisions about how we buy, prep, pack and deliver — and a
              willingness to change when a supplier gets it wrong.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {SUSTAINABILITY_PILLARS.map((pillar) => (
                <div
                  key={pillar.sdg}
                  className="rounded-2xl border border-sumi/10 bg-rice/65 p-5"
                >
                  <span className="flex size-9 items-center justify-center rounded-full border border-forest/20 font-display text-sm font-semibold text-forest">
                    {pillar.sdg}
                  </span>
                  <h3 className="mt-3 font-sans text-sm font-bold">{pillar.title}</h3>
                  <p className="mt-2 text-[11px] leading-5 text-sumi/55">{pillar.body}</p>
                </div>
              ))}
            </div>
            <Link
              href="/sustainability"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-forest link-underline"
            >
              How we keep it honest
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <Reveal delay={0.08} className="relative">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-[2rem] rounded-br-[6rem] border border-sumi/10 shadow-xl shadow-sumi/5">
              <Image
                src="/images/nigiri-box.jpg"
                alt="Nigiri and maki neatly packed into a paper takeaway box"
                fill
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105"
                quality={75}
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-forest p-5 text-rice">
                <p className="font-display text-2xl">0</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-rice/50">
                  single-use plastic in our boxes
                </p>
              </div>
              <div className="rounded-2xl border border-sumi/10 bg-rice/65 p-5">
                <p className="font-display text-2xl">3</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-sumi/45">
                  packaging rules we hold suppliers to
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Student offer */}
      <section className="bg-yuzu py-16 sm:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[1fr_0.82fr]">
          <Reveal>
            <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-sumi/55">
              <Sprout className="size-3" aria-hidden="true" />
              Students, this one is for you
            </p>
            <h2 className="mt-4 max-w-2xl font-display text-4xl leading-[0.98] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              Ten percent off,
              <br />
              <em>without the small print.</em>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-sumi/65">
              Valid on food orders for collection or local delivery. Enter the
              code at checkout and keep your student ID with you.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <span className="rounded-full border-2 border-dashed border-sumi/25 bg-rice/50 px-5 py-2.5 font-mono text-lg font-bold tracking-[0.16em]">
                {content.studentCode}
              </span>
              <Link
                href="/offers"
                className={buttonVariants({ variant: "default" })}
              >
                See all offers
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="relative">
            <div className="relative mx-auto max-w-sm rounded-3xl bg-rice p-5 shadow-[0_30px_60px_-35px_rgba(18,33,27,0.5)]">
              <div className="flex items-start justify-between border-b border-dashed border-sumi/20 pb-4">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-sumi/35">
                    Green Sushi · Student card
                  </p>
                  <p className="mt-2 font-display text-2xl tracking-tight">10% off food</p>
                </div>
                <Leaf className="size-5 text-moss" aria-hidden="true" />
              </div>
              <div className="py-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-sumi/35">
                  Use code
                </p>
                <p className="mt-1 font-mono text-3xl font-bold tracking-[0.18em] text-forest">
                  {content.studentCode}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-sumi/20 pt-4 text-[10px] text-sumi/45">
                <span>Across the UK</span>
                <span>Food only</span>
              </div>
            </div>
            <p className="mt-4 text-center text-[10px] text-sumi/45">
              Free delivery on food orders over {formatPrice(content.freeDeliveryThreshold)}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-rice py-20 sm:py-28">
        <div className="container-page">
          <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="rule-label">From the table</p>
              <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
                First bites,
                <br />
                <em className="text-moss">first words.</em>
              </h2>
            </div>
            <div className="max-w-sm sm:text-right">
              <p className="text-xs leading-6 text-sumi/50">
                Feedback from our pilot tasting sessions. Verified customer
                reviews will replace these as the kitchen opens.
              </p>
              <Link
                href="/testimonials"
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-forest link-underline"
              >
                Read or leave a review
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          {testimonials.length > 0 ? (
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {testimonials.map((testimonial, index) => (
                <Reveal key={testimonial.id} delay={index * 0.06}>
                  <TestimonialCard testimonial={testimonial} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-3xl border border-dashed border-sumi/15 bg-washi/60 p-10 text-center">
              <p className="font-display text-2xl">No reviews yet — be the first.</p>
              <Link
                href="/testimonials"
                className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-forest link-underline"
              >
                Leave a review
                <ArrowUpRight className="size-4" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* FAQ + final CTA */}
      <section className="border-t border-sumi/10 bg-rice pb-20 sm:pb-28">
        <div className="container-page grid gap-10 pt-16 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <Reveal>
            <p className="rule-label">Good to know</p>
            <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.04em] sm:text-5xl">
              Ask us anything.
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-6 text-sumi/55">
              Allergens, delivery, student codes and what happens after you hit
              order.
            </p>
            <Link
              href="/faq"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-forest link-underline"
            >
              All questions
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={0.06}>
            <FaqList items={FAQS.slice(0, 4)} />
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-sumi py-20 text-rice sm:py-24">
        <Image
          src="/images/platter.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-sumi via-sumi/90 to-sumi/40" />
        <div className="container-page relative">
          <Reveal className="max-w-2xl">
            <Badge variant="dark">Collection or delivery</Badge>
            <h2 className="mt-5 font-display text-4xl leading-[0.98] tracking-[-0.04em] sm:text-6xl">
              Rice on. Box ready.
              <br />
              <em className="text-yuzu">Let&apos;s eat.</em>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-rice/60">
              Order before the kitchen gets busy. Collection is quick at points
              across the UK, delivery is local, and every box leaves without
              single-use plastic.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/menu"
                className={buttonVariants({
                  variant: "yuzu",
                  size: "lg",
                  className: "group",
                })}
              >
                Order now
                <ArrowRight
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/contact"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "border-rice/25 text-rice hover:border-rice hover:bg-rice hover:text-sumi",
                })}
              >
                Contact the kitchen
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

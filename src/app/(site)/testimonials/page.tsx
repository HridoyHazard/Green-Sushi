import type { Metadata } from "next";
import { MessageSquareQuote, Star } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { TestimonialCard } from "@/components/site/testimonial-card";
import { TestimonialForm } from "@/components/forms/testimonial-form";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { getApprovedTestimonials, getMenuItems } from "@/lib/data";

export const metadata: Metadata = {
  title: "Reviews",
  description:
    "Read pilot tasting feedback and leave a review for Green Sushi.",
  alternates: { canonical: "/testimonials" },
};

export const revalidate = 120;

export default async function TestimonialsPage() {
  const testimonials = await getApprovedTestimonials({ limit: 30 });
  const dishes = (await getMenuItems()).map((item) => item.name);
  const average =
    testimonials.length > 0
      ? testimonials.reduce((sum, item) => sum + item.rating, 0) /
        testimonials.length
      : 0;
  const pilotCount = testimonials.filter((item) => item.pilot).length;

  return (
    <>
      <PageHero
        label="Reviews"
        title={
          <>
            First bites,
            <br />
            <em className="text-moss">honest words.</em>
          </>
        }
        intro="Feedback from pilot tasting sessions while the kitchen opens. These are labelled as pilot feedback — real customer reviews will join them, unedited."
        compact
      >
        <div className="flex flex-wrap items-center gap-3">
          {testimonials.length > 0 ? (
            <>
              <span className="flex items-center gap-2 rounded-full bg-rice px-4 py-2 text-sm font-bold">
                <Star className="size-4 fill-yuzu text-yuzu" aria-hidden="true" />
                {average.toFixed(1)} / 5
              </span>
              <span className="text-xs text-sumi/50">
                {testimonials.length} published review
                {testimonials.length === 1 ? "" : "s"}
                {pilotCount > 0 ? ` · ${pilotCount} pilot` : ""}
              </span>
            </>
          ) : (
            <Badge variant="outline">No published reviews yet</Badge>
          )}
        </div>
      </PageHero>

      <section className="bg-rice py-12 sm:py-16">
        <div className="container-page">
          {testimonials.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {testimonials.map((testimonial, index) => (
                <Reveal key={testimonial.id} delay={Math.min(index * 0.04, 0.2)}>
                  <TestimonialCard testimonial={testimonial} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-sumi/15 bg-washi/40 px-6 py-20 text-center">
              <MessageSquareQuote className="size-8 text-moss" aria-hidden="true" />
              <h2 className="mt-4 font-display text-3xl">No reviews yet.</h2>
              <p className="mt-2 max-w-sm text-sm leading-6 text-sumi/55">
                Be the first to tell us how the box landed. Reviews are moderated
                before they appear.
              </p>
            </div>
          )}

          <div className="mt-14 grid gap-10 rounded-[2rem] border border-sumi/10 bg-washi/40 p-6 sm:p-9 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <p className="rule-label">Your turn</p>
              <h2 className="mt-4 font-display text-4xl leading-[1.02] tracking-[-0.04em]">
                Tell us how
                <br />
                <em className="text-moss">it went.</em>
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-6 text-sumi/60">
                Reviews help a small kitchen improve. Tell us what you ordered,
                what worked and what did not. We do not edit quotes and we do not
                invent them.
              </p>
              <ul className="mt-5 space-y-2 text-[11px] font-semibold text-sumi/45">
                <li>· Only reviews from real orders or tasting sessions are published.</li>
                <li>· Your email is never shown.</li>
                <li>· Reviews appear after moderation, usually within a day.</li>
              </ul>
            </div>
            <div>
              <TestimonialForm dishes={dishes} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

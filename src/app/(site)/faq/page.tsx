import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, MessageCircleQuestion } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { FaqList } from "@/components/site/faq-list";
import { buttonVariants } from "@/components/ui/button";
import { FAQS } from "@/lib/content";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers about Green Sushi delivery, collection, allergens, student discount, payment and packaging in Ipswich.",
  alternates: { canonical: "/faq" },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />
      <PageHero
        label="FAQ"
        title={
          <>
            The questions
            <br />
            <em className="text-moss">we actually get.</em>
          </>
        }
        intro="Delivery, allergens, student codes and what happens after you hit order. If your question is not here, the kitchen will answer it directly."
        compact
      />

      <section className="bg-rice py-12 sm:py-16">
        <div className="container-page grid gap-12 lg:grid-cols-[0.65fr_1.35fr] lg:gap-16">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-sumi/10 bg-washi/50 p-6">
              <MessageCircleQuestion className="size-5 text-moss" aria-hidden="true" />
              <h2 className="mt-3 font-display text-2xl">Still unsure?</h2>
              <p className="mt-2 text-sm leading-6 text-sumi/55">
                Email the kitchen before ordering if you have an allergy, a group
                order or a delivery question.
              </p>
              <Link
                href="/contact"
                className={buttonVariants({ className: "mt-4 w-full" })}
              >
                Ask the kitchen
                <ArrowUpRight aria-hidden="true" />
              </Link>
              <Link
                href="/allergens"
                className={buttonVariants({
                  variant: "outline",
                  className: "mt-2 w-full",
                })}
              >
                Allergen matrix
              </Link>
            </div>
          </aside>

          <div>
            <FaqList items={FAQS} />
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { getSiteContent } from "@/lib/data";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "Ordering, delivery, collection, payment and cancellation terms for Green Sushi.",
  alternates: { canonical: "/terms" },
};

export const revalidate = 300;

export default async function TermsPage() {
  const content = await getSiteContent();

  const sections = [
    {
      title: "Ordering",
      body: "Orders placed through this website are requests to prepare food. The kitchen confirms each order by email or phone. If a dish is unavailable we will contact you before starting. Requested times are best efforts; we will tell you if the kitchen cannot meet one.",
    },
    {
      title: "Prices and payment",
      body: `Prices are in pounds sterling and include VAT where applicable. Delivery is ${formatPrice(content.deliveryFee)} and free on food orders over ${formatPrice(content.freeDeliveryThreshold)}. Delivery orders have a minimum food value of ${formatPrice(content.minimumOrder)}. Payment is taken on collection or delivery by card or cash. No card details are stored on this website.`,
    },
    {
      title: "Delivery and collection",
      body: "We deliver locally across the UK and offer collection from points across the UK — your chosen point is on your order confirmation. You are responsible for providing a correct address, postcode and contact number. If we cannot reach you or the address at the agreed time, the order may be treated as collected and no refund is due.",
    },
    {
      title: "Allergens and dietary needs",
      body: "Allergen information is provided on the menu and allergen matrix. Our kitchen handles fish, crustaceans, molluscs, egg, soy, sesame, mustard, sulphites and gluten, so cross-contact is possible. It is your responsibility to review the information and tell us about serious allergies before ordering. Vegan and gluten-free labels describe recipes, not a certified environment.",
    },
    {
      title: "Changes and cancellations",
      body: "Because food is made to order, please contact us as soon as possible if you need to change or cancel. Once preparation has started we may not be able to cancel, and bespoke or large group orders may be non-refundable. If we cancel an order, any payment made for it will be refunded.",
    },
    {
      title: "Student discount",
      body: `The ${content.studentCode} code gives ${content.studentDiscount}% off the food subtotal for current students. It cannot be combined with other offers, applies to food only and may be refused if student ID is not available at collection or delivery.`,
    },
    {
      title: "Reviews and content",
      body: "Reviews are moderated before publication. We may edit for length or remove content that is unlawful, misleading or abusive, but we do not invent customer reviews. Pilot feedback is labelled as such. Menu photography is representative; presentation can vary.",
    },
    {
      title: "Liability",
      body: "Nothing in these terms limits liability that cannot be limited by law, including for death or personal injury caused by negligence, or for faulty or incorrectly described food. Otherwise our liability is limited to the value of the affected order.",
    },
    {
      title: "Governing law",
      body: "These terms are governed by the law of England and Wales. Consumer rights and remedies under UK law are not affected.",
    },
  ];

  return (
    <>
      <PageHero
        label="Terms"
        title={
          <>
            The practical
            <br />
            <em className="text-moss">small print.</em>
          </>
        }
        intro="How ordering, delivery, payment and cancellations work at Green Sushi. Short version: we cook fresh, tell you the truth about allergens, and ask for a little notice on changes."
        compact
      />
      <section className="bg-rice py-12 sm:py-16">
        <div className="container-page max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sumi/40">
            Last updated: December 2026
          </p>
          <div className="mt-8 space-y-9">
            {sections.map((section, index) => (
              <section key={section.title}>
                <h2 className="font-display text-2xl">
                  {String(index + 1).padStart(2, "0")}. {section.title}
                </h2>
                <p className="mt-3 text-sm leading-7 text-sumi/60">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
          <div className="mt-10 rounded-2xl border border-sumi/10 bg-washi/45 p-6 text-sm leading-7 text-sumi/60">
            <p className="font-display text-xl text-sumi">Questions?</p>
            <p className="mt-1">
              Contact{" "}
              <a
                href={`mailto:${content.email}`}
                className="font-semibold text-forest underline"
              >
                {content.email}
              </a>{" "}
              or call {content.phone}. See our{" "}
              <Link href="/privacy" className="font-semibold text-forest underline">
                privacy notice
              </Link>{" "}
              for how we handle data.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

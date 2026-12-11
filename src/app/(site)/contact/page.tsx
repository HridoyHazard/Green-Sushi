import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { FacebookIcon, InstagramIcon } from "@/components/ui/social-icons";
import { ContactForm } from "@/components/forms/contact-form";
import { Reveal } from "@/components/ui/reveal";
import { Badge } from "@/components/ui/badge";
import { getSiteContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Green Sushi about orders, allergens, delivery or catering.",
  alternates: { canonical: "/contact" },
};

export const revalidate = 300;

export default async function ContactPage() {
  const content = await getSiteContent();

  return (
    <>
      <PageHero
        label="Contact"
        title={
          <>
            Talk to
            <br />
            <em className="text-moss">the kitchen.</em>
          </>
        }
        intro="Questions about an order, an allergy or a group lunch? Use the form or contact us directly. We answer emails within one working day."
        compact
      >
        <Badge variant="sage">Usually replies within one working day</Badge>
      </PageHero>

      <section className="bg-rice py-12 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal className="space-y-5">
            <div className="rounded-[1.75rem] border border-sumi/10 bg-forest p-6 text-rice sm:p-7">
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-yuzu">
                Find us
              </p>
              <p className="mt-4 flex gap-3 text-sm leading-6">
                <MapPin className="mt-0.5 size-4 shrink-0 text-yuzu" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">{content.address}</span>
                  <span className="mt-1 block text-xs text-rice/55">
                    Collection point confirmed with every order.
                  </span>
                </span>
              </p>
              <ul className="mt-5 space-y-3 border-t border-rice/10 pt-5 text-sm">
                <li className="flex gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-yuzu" aria-hidden="true" />
                  <a
                    href={`tel:${content.phone.replace(/\s/g, "")}`}
                    className="hover:text-yuzu"
                  >
                    {content.phone}
                  </a>
                </li>
                <li className="flex gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-yuzu" aria-hidden="true" />
                  <a href={`mailto:${content.email}`} className="break-all hover:text-yuzu">
                    {content.email}
                  </a>
                </li>
              </ul>
              <div className="mt-5 flex gap-2 border-t border-rice/10 pt-5">
                {content.instagramUrl ? (
                  <a
                    href={content.instagramUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="Instagram"
                    className="flex size-9 items-center justify-center rounded-full border border-rice/15 text-rice/70 transition hover:border-yuzu hover:text-yuzu"
                  >
                    <InstagramIcon className="size-4" />
                  </a>
                ) : null}
                {content.facebookUrl ? (
                  <a
                    href={content.facebookUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="Facebook"
                    className="flex size-9 items-center justify-center rounded-full border border-rice/15 text-rice/70 transition hover:border-yuzu hover:text-yuzu"
                  >
                    <FacebookIcon className="size-4" />
                  </a>
                ) : null}
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-sumi/10 bg-washi/50 p-6">
              <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.18em] text-moss">
                <Clock className="size-3.5" aria-hidden="true" /> Kitchen hours
              </p>
              <ul className="mt-3 space-y-1.5 text-sm text-sumi/65">
                {content.openingHours.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="mt-4 border-t border-sumi/10 pt-4 text-[11px] leading-5 text-sumi/45">
                {content.deliveryNote}
              </p>
              <Link
                href="/allergens"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-forest link-underline"
              >
                Check the allergen guide before ordering
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-[1.75rem] border border-sumi/10 bg-rice/70 p-6 sm:p-8">
              <h2 className="font-display text-3xl">Send a message</h2>
              <p className="mt-2 text-sm leading-6 text-sumi/55">
                Include your order number if you have one. For allergy questions,
                tell us what you are avoiding and we will check with the bench.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-sumi/10 bg-yuzu py-12">
        <div className="container-page flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl">
              Ready to order instead?
            </h2>
            <p className="mt-1 text-sm text-sumi/60">
              Collection points across the UK, or local delivery.
            </p>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-bold text-rice transition hover:bg-sumi"
          >
            See the menu
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}

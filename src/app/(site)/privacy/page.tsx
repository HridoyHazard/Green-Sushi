import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/page-hero";
import { getSiteContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How Green Sushi collects, uses and protects personal information for orders and enquiries.",
  alternates: { canonical: "/privacy" },
};

export const revalidate = 300;

const sections = [
  {
    title: "Who we are",
    body: "Green Sushi is a sushi takeaway operating collection points across the UK. For privacy questions, contact us using the details on this page.",
  },
  {
    title: "What we collect",
    body: "When you place an order we collect your name, email address, phone number, fulfilment details (address and postcode for delivery), order contents, notes and discount code. When you contact us or leave a review we collect the details you choose to provide. We do not take or store card details on this website.",
  },
  {
    title: "Why we use it",
    body: "We use your information to prepare and fulfil your order, contact you about it, handle allergens and changes, respond to enquiries, moderate reviews, keep basic business records and prevent spam or abuse. We do not sell your data or use it for third-party advertising.",
  },
  {
    title: "How long we keep it",
    body: "Order records are kept for up to 24 months for accounting and dispute purposes, then deleted or anonymised. Enquiries are kept for up to 12 months. Unapproved reviews are kept only as long as needed to moderate them. You can ask us to delete your data sooner where the law allows.",
  },
  {
    title: "Cookies and local storage",
    body: "We keep your basket in your browser's local storage so it survives a refresh. The admin area uses a secure, http-only session cookie for staff only. We do not use advertising or analytics cookies on the public site.",
  },
  {
    title: "Who we share it with",
    body: "Our hosting and database providers process data on our behalf under their own security terms. We may share information with payment or delivery providers where needed to complete an order, or with authorities where the law requires it. We do not share data for marketing.",
  },
  {
    title: "Your rights",
    body: "You have the right to ask what personal data we hold, to correct it, to request deletion, to restrict or object to processing, and to complain to the Information Commissioner's Office (ICO). To exercise any of these rights, email us and we will respond within one month.",
  },
  {
    title: "Security",
    body: "The site uses encryption in transit, access controls and a protected admin area. No system is perfect; if we become aware of a breach affecting your data we will notify you and the ICO where required.",
  },
];

export default async function PrivacyPage() {
  const content = await getSiteContent();

  return (
    <>
      <PageHero
        label="Privacy"
        title={
          <>
            Your data,
            <br />
            <em className="text-moss">kept simple.</em>
          </>
        }
        intro="We only ask for what we need to cook and deliver your order, and we do not sell it. This notice explains the rest in plain English."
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
            <section className="rounded-2xl border border-sumi/10 bg-washi/45 p-6">
              <h2 className="font-display text-2xl">Contact</h2>
              <p className="mt-2 text-sm leading-7 text-sumi/60">
                {content.address} ·{" "}
                <a
                  href={`mailto:${content.email}`}
                  className="font-semibold text-forest underline"
                >
                  {content.email}
                </a>{" "}
                · {content.phone}
              </p>
            </section>
          </div>
          <p className="mt-10 text-sm text-sumi/50">
            See also our{" "}
            <Link href="/terms" className="font-semibold text-forest underline">
              terms of service
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}

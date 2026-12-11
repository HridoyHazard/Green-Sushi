import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Lock, Leaf } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { requireCustomerPage } from "@/lib/auth";
import { COLLECTION_POINT_VALUES } from "@/lib/constants";
import { getCustomerProfile, getSiteContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Confirm your Green Sushi order for collection point pickup or local delivery.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ point?: string; when?: string }>;
}) {
  const session = await requireCustomerPage("/checkout");
  const content = await getSiteContent();
  const profile = await getCustomerProfile(session.sub);
  const { point, when } = await searchParams;
  const initialPoint = COLLECTION_POINT_VALUES.includes(
    point as (typeof COLLECTION_POINT_VALUES)[number],
  )
    ? point
    : undefined;
  const initialWhen = when?.trim().slice(0, 100) || undefined;

  return (
    <>
      <section className="border-b border-sumi/10 texture-washi">
        <div className="container-page py-12 sm:py-16">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="rule-label">Checkout</p>
              <h1 className="mt-4 font-display text-5xl leading-[0.95] tracking-[-0.04em] sm:text-6xl">
                Almost
                <em className="text-moss"> there.</em>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-sumi/60">
                Tell us who it is for and when you would like it. Payment happens
                on collection or delivery — no card details are taken here.
              </p>
            </div>
            <ul className="flex flex-col gap-2 text-[11px] font-semibold text-sumi/55">
              <li className="flex items-center gap-2">
                <Leaf className="size-3.5 text-moss" aria-hidden="true" />
                Plastic-free packaging on every order
              </li>
              <li className="flex items-center gap-2">
                <Lock className="size-3.5 text-moss" aria-hidden="true" />
                Allergens confirmed before the kitchen starts
              </li>
              <li className="flex items-center gap-2">
                <ArrowUpRight className="size-3.5 text-moss" aria-hidden="true" />
                Collection points across the UK
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-rice py-10 sm:py-14">
        <div className="container-page">
          {profile ? (
            <p className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-sage/40 bg-sage/15 px-4 py-3 text-xs text-sumi/65">
              <span className="font-semibold text-forest">
                Signed in as {profile.email}.
              </span>
              Your saved details are filled in below.
              <Link href="/account" className="font-semibold text-forest underline">
                Your account
              </Link>
            </p>
          ) : null}
          <CheckoutForm
            content={content}
            defaults={profile ?? undefined}
            initialPoint={initialPoint}
            initialWhen={initialWhen}
          />
          <p className="mt-10 border-t border-sumi/10 pt-5 text-[11px] leading-5 text-sumi/45">
            By placing an order you agree to our{" "}
            <Link href="/terms" className="font-semibold text-forest underline">
              terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-semibold text-forest underline">
              privacy notice
            </Link>
            . Allergen information is guidance, not a guarantee; contact us before
            ordering if you have a serious allergy.
          </p>
        </div>
      </section>
    </>
  );
}

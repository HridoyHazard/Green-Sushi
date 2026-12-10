import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Lock, Leaf } from "lucide-react";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { getCustomerSession } from "@/lib/auth";
import { getCustomerProfile, getSiteContent } from "@/lib/data";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Confirm your Green Sushi order for collection or Ipswich delivery.",
  robots: { index: false, follow: false },
};

export const revalidate = 300;

export default async function CheckoutPage() {
  const content = await getSiteContent();
  const session = await getCustomerSession();
  const profile = session ? await getCustomerProfile(session.sub) : null;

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
                Delivery across Ipswich IP1–IP5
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
          <CheckoutForm content={content} defaults={profile ?? undefined} />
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

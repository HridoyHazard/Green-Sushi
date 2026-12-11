import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, Leaf, MapPin } from "lucide-react";
import { DailySpecialBanner } from "@/components/menu/daily-special-banner";
import { MakiBuilder } from "@/components/menu/maki-builder";
import { MenuBrowser } from "@/components/menu/menu-browser";
import { PageHero } from "@/components/site/page-hero";
import { Badge } from "@/components/ui/badge";
import { getCurrentCustomerSession } from "@/lib/auth";
import { getCustomerProfile, getMenuItems } from "@/lib/data";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Fresh nigiri, maki, sashimi, vegan rolls and student bundles made to order. Full allergen information on every dish.",
  alternates: { canonical: "/menu" },
};

export default async function MenuPage() {
  const session = await getCurrentCustomerSession();
  const profile = session ? await getCustomerProfile(session.sub) : null;
  const allItems = await getMenuItems({ includeUnavailable: true });
  const items = allItems.filter((item) => item.available);
  const dailySpecial = allItems.find((item) => item.dailySpecial) ?? null;
  const minPrice = items.reduce(
    (min, item) => Math.min(min, item.price),
    items[0]?.price ?? 0,
  );

  return (
    <>
      <PageHero
        label="The menu"
        title={
          <>
            Order the
            <br />
            <em className="text-moss">good stuff.</em>
          </>
        }
        intro="Nigiri, maki, sashimi and plant-based rolls, made after you order. Everything is listed with its allergens, so nobody has to guess."
        image="/images/sushi-board.jpg"
        imageAlt="An assortment of freshly prepared sushi on a dark board"
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="yuzu">
            <Clock className="size-3" aria-hidden="true" />
            Ready from 30 minutes
          </Badge>
          <Badge variant="default">
            <MapPin className="size-3" aria-hidden="true" />
            UK collection points
          </Badge>
          <Badge variant="sage">
            <Leaf className="size-3" aria-hidden="true" />
            Plastic-free packaging
          </Badge>
        </div>
      </PageHero>

      <section className="bg-rice py-12 sm:py-16">
        <div className="container-page">
          <div className="mb-8 flex flex-col justify-between gap-3 border-b border-sumi/10 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[0.68rem] font-bold uppercase tracking-[0.18em] text-moss">
                From {formatPrice(minPrice)}
              </p>
              <p className="mt-1.5 text-sm text-sumi/55">
                Order for collection or local delivery. Pay on collection or
                delivery — no card details are taken online.
              </p>
            </div>
            <Link
              href="/allergens"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-forest link-underline"
            >
              Full allergen matrix
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <DailySpecialBanner item={dailySpecial} />
          <div className="mt-6">
            <MakiBuilder taste={profile?.taste} />
          </div>
          <MenuBrowser items={items} taste={profile?.taste} />
        </div>
      </section>
    </>
  );
}

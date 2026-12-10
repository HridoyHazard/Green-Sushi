import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Check, Leaf } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ALLERGENS, DIETARY_TAGS, MENU_CATEGORIES } from "@/lib/constants";
import { getMenuItems } from "@/lib/data";

export const metadata: Metadata = {
  title: "Allergens",
  description:
    "Full allergen and dietary guide for every dish on the Green Sushi menu in Ipswich.",
  alternates: { canonical: "/allergens" },
};

export const revalidate = 300;

export default async function AllergensPage() {
  const items = await getMenuItems();

  return (
    <>
      <PageHero
        label="Allergens & dietary"
        title={
          <>
            Know what is
            <br />
            <em className="text-moss">in the box.</em>
          </>
        }
        intro="Every dish is listed against the 14 major allergens we handle. If you have a serious allergy, talk to the kitchen before ordering — we would rather have the conversation than guess."
        compact
      >
        <div className="flex flex-wrap gap-2">
          <Badge variant="yuzu">
            <AlertTriangle className="size-3" aria-hidden="true" /> Shared kitchen
          </Badge>
          <Badge variant="sage">
            <Leaf className="size-3" aria-hidden="true" /> Vegan options marked
          </Badge>
          <Badge variant="outline">Updated with every menu change</Badge>
        </div>
      </PageHero>

      <section className="bg-rice py-12 sm:py-16">
        <div className="container-page">
          <div className="rounded-2xl border border-shiso/20 bg-shiso/[0.06] p-5 text-sm leading-6 text-sumi/70">
            <p className="font-bold text-shiso">Important</p>
            <p className="mt-1.5">
              Our kitchen handles fish, crustaceans, molluscs, egg, soy, sesame,
              mustard, sulphites and cereals containing gluten. We take allergen
              care seriously, but we cannot guarantee a completely allergen-free
              environment. If your allergy is severe,{" "}
              <Link href="/contact" className="font-semibold text-forest underline">
                contact us before ordering
              </Link>
              .
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-semibold text-sumi/50">
            <span className="flex items-center gap-1.5">
              <span className="flex size-4 items-center justify-center rounded-full bg-forest text-rice">
                <Check className="size-2.5" aria-hidden="true" />
              </span>
              Contains allergen
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-4 rounded-full border border-sumi/15 bg-rice" />
              Not listed
            </span>
            <span>·</span>
            <span>V = vegan · VG = vegetarian · GF = gluten-free recipe</span>
          </div>

          <div className="mt-5 overflow-x-auto rounded-2xl border border-sumi/10">
            <table className="w-full min-w-[62rem] border-collapse text-left text-xs">
              <caption className="sr-only">
                Allergen matrix for the Green Sushi menu
              </caption>
              <thead>
                <tr className="bg-forest text-rice">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 bg-forest px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.12em]"
                  >
                    Dish
                  </th>
                  <th scope="col" className="px-2 py-3.5 text-center text-[10px] font-bold">
                    V
                  </th>
                  <th scope="col" className="px-2 py-3.5 text-center text-[10px] font-bold">
                    VG
                  </th>
                  <th scope="col" className="px-2 py-3.5 text-center text-[10px] font-bold">
                    GF
                  </th>
                  {ALLERGENS.map((allergen) => (
                    <th
                      key={allergen}
                      scope="col"
                      className="min-w-[4.5rem] px-1.5 py-3.5 text-center align-bottom text-[9px] font-bold leading-tight"
                    >
                      {allergen}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MENU_CATEGORIES.map((category) => {
                  const categoryItems = items.filter(
                    (item) => item.category === category.value,
                  );
                  if (categoryItems.length === 0) return null;
                  return (
                    <FragmentGroup key={category.value} label={category.label}>
                      {categoryItems.map((item) => (
                        <tr
                          key={item.id}
                          className="border-t border-sumi/10 odd:bg-rice even:bg-washi/35"
                        >
                          <th
                            scope="row"
                            className="sticky left-0 z-10 max-w-[15rem] bg-inherit px-4 py-3 font-semibold"
                          >
                            {item.name}
                            <span className="mt-0.5 block text-[9px] font-normal text-sumi/40">
                              {item.dietary.includes("raw-fish")
                                ? "Contains raw fish"
                                : "\u00A0"}
                            </span>
                          </th>
                          <DietCell on={item.dietary.includes("vegan")} />
                          <DietCell on={item.dietary.includes("vegetarian")} />
                          <DietCell on={item.dietary.includes("gluten-free")} />
                          {ALLERGENS.map((allergen) => (
                            <td
                              key={allergen}
                              className="px-1.5 py-3 text-center"
                            >
                              {item.allergens.includes(allergen) ? (
                                <span className="mx-auto flex size-4 items-center justify-center rounded-full bg-forest text-rice">
                                  <Check className="size-2.5" aria-hidden="true" />
                                  <span className="sr-only">Contains {allergen}</span>
                                </span>
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className="mx-auto block size-4 rounded-full border border-sumi/10 bg-rice/70"
                                />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </FragmentGroup>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-sumi/10 bg-washi/45 p-6">
              <h2 className="font-display text-2xl">Dietary key</h2>
              <dl className="mt-4 space-y-3 text-sm">
                {DIETARY_TAGS.map((tag) => (
                  <div key={tag.value} className="flex items-start gap-3">
                    <dt className="w-28 shrink-0 font-semibold">{tag.label}</dt>
                    <dd className="text-sumi/55">
                      {tag.value === "vegan"
                        ? "No animal products in the recipe."
                        : tag.value === "vegetarian"
                          ? "No fish, meat or shellfish; may contain egg or dairy."
                          : tag.value === "gluten-free"
                            ? "Made with gluten-free ingredients where listed. Not a gluten-free kitchen."
                            : "Contains raw fish — not suitable during pregnancy or for some immune conditions."}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl border border-sumi/10 bg-forest p-6 text-rice">
              <h2 className="font-display text-2xl">Need a substitution?</h2>
              <p className="mt-2 text-sm leading-6 text-rice/60">
                Ask before ordering. Some dishes can be made with gluten-free
                tamari or without sesame, but the kitchen needs to confirm what is
                possible that day. We will never promise a swap we cannot keep.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href="/contact"
                  className={buttonVariants({ variant: "yuzu" })}
                >
                  Contact the kitchen
                  <ArrowUpRight aria-hidden="true" />
                </Link>
                <Link
                  href="/menu"
                  className={buttonVariants({
                    variant: "outline",
                    className:
                      "border-rice/25 text-rice hover:border-rice hover:bg-rice hover:text-sumi",
                  })}
                >
                  Back to menu
                </Link>
              </div>
            </div>
          </div>

          <p className="mt-8 text-[11px] leading-5 text-sumi/45">
            Allergen information is reviewed when suppliers or recipes change.
            Recipes are prepared in a shared kitchen, so cross-contact is possible.
            This guide is informational and does not replace medical advice.
          </p>
        </div>
      </section>
    </>
  );
}

function DietCell({ on }: { on: boolean }) {
  return (
    <td className="px-2 py-3 text-center">
      {on ? (
        <>
          <Check className="mx-auto size-3.5 text-moss" aria-hidden="true" />
          <span className="sr-only">Yes</span>
        </>
      ) : (
        <span aria-hidden="true" className="text-sumi/20">
          —
        </span>
      )}
    </td>
  );
}

function FragmentGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <>
      <tr className="bg-sage/20">
        <th
          colSpan={4 + ALLERGENS.length}
          scope="colgroup"
          className="sticky left-0 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-forest"
        >
          {label}
        </th>
      </tr>
      {children}
    </>
  );
}

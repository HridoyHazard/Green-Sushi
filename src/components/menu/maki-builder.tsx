"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import {
  MAKI_BASES,
  MAKI_EXTRAS,
  MAKI_FILLINGS,
  MAKI_SAUCES,
  customMakiSummary,
  type CustomMakiInput,
} from "@/lib/maki";
import { tasteConflicts } from "@/lib/taste";
import type { TasteProfile } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

export function MakiBuilder({ taste }: { taste?: TasteProfile }) {
  const { addItem, setOpen } = useCart();
  const [base, setBase] = useState("white-rice");
  const [filling, setFilling] = useState("salmon");
  const [sauce, setSauce] = useState("spicy-mayo");
  const [extras, setExtras] = useState<string[]>(["sesame"]);

  const input: CustomMakiInput = useMemo(
    () => ({ base, filling, sauce, extras }),
    [base, filling, sauce, extras],
  );
  const summary = useMemo(() => customMakiSummary(input), [input]);

  const conflicts = useMemo(
    () =>
      summary
        ? tasteConflicts(
            [
              {
                name: "Your maki",
                dietary: summary.dietary,
                allergens: summary.allergens,
                spiceLevel: sauce === "spicy-mayo" ? 2 : 0,
              },
            ],
            taste,
          )
        : [],
    [summary, taste, sauce],
  );

  function toggleExtra(id: string) {
    setExtras((current) =>
      current.includes(id)
        ? current.filter((extra) => extra !== id)
        : [...current, id].slice(0, 4),
    );
  }

  function add() {
    if (!summary) return;
    const signature = `${input.base}|${input.filling}|${input.sauce}|${[...input.extras].sort().join("+")}`;
    addItem({
      id: `custom:${signature}`,
      menuItemId: "custom-maki",
      name: summary.name,
      slug: "custom-maki",
      image: "/images/maki-board.jpg",
      price: summary.price,
      dietary: summary.dietary,
      allergens: summary.allergens,
      spiceLevel: sauce === "spicy-mayo" ? 2 : 0,
      category: "signature-rolls",
      customMaki: input,
    });
    toast.success("Your maki is in the basket", {
      description: summary.name,
      action: { label: "View basket", onClick: () => setOpen(true) },
    });
  }

  return (
    <section
      aria-labelledby="maki-builder-heading"
      className="mb-10 rounded-[1.75rem] border border-sumi/10 bg-washi/55 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="rule-label">Build your own</p>
          <h2 id="maki-builder-heading" className="mt-2 font-display text-2xl">
            Your maki, your rules.
          </h2>
          <p className="mt-1 max-w-lg text-sm leading-6 text-sumi/55">
            Pick a base, filling, sauce and extras. Allergens update as you
            go, and the kitchen makes it after you order.
          </p>
        </div>
        {summary ? (
          <p className="font-display text-2xl tabular-nums">
            {formatPrice(summary.price)}
          </p>
        ) : null}
      </div>

      <OptionGroup
        label="Base"
        options={MAKI_BASES}
        value={base}
        onChange={setBase}
      />
      <OptionGroup
        label="Filling"
        options={MAKI_FILLINGS}
        value={filling}
        onChange={setFilling}
      />
      <OptionGroup
        label="Sauce"
        options={MAKI_SAUCES}
        value={sauce}
        onChange={setSauce}
      />
      <OptionGroup
        label="Extras"
        options={MAKI_EXTRAS}
        value={extras}
        onChange={toggleExtra}
        multiple
      />

      {summary ? (
        <p className="mt-4 text-[11px] leading-5 text-sumi/55">
          <span className="font-semibold text-sumi">Allergens: </span>
          {summary.allergens.length > 0
            ? summary.allergens.join(", ")
            : "None declared"}
          {summary.dietary.length > 0
            ? ` · ${summary.dietary.join(", ")}`
            : ""}
        </p>
      ) : null}

      {conflicts.length > 0 ? (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-yuzu/50 bg-yuzu/25 px-4 py-3 text-xs leading-5 text-sumi/75"
        >
          Heads up: this combination sits outside the taste profile on your
          account. You can still add it.
        </p>
      ) : null}

      <Button type="button" className="mt-5" disabled={!summary} onClick={add}>
        <Plus aria-hidden="true" />
        Add my maki{summary ? ` · ${formatPrice(summary.price)}` : ""}
      </Button>
    </section>
  );
}

type Option = { id: string; label: string; price: number };

function OptionGroup({
  label,
  options,
  value,
  onChange,
  multiple = false,
}: {
  label: string;
  options: Option[];
  value: string | string[];
  onChange: (id: string) => void;
  multiple?: boolean;
}) {
  const isActive = (id: string) =>
    multiple ? (value as string[]).includes(id) : value === id;
  return (
    <fieldset className="mt-5">
      <legend className="field-label">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={isActive(option.id)}
            onClick={() => onChange(option.id)}
            className={cn(
              "rounded-full border px-3.5 py-2 text-xs font-semibold transition",
              isActive(option.id)
                ? "border-forest bg-forest text-rice"
                : "border-sumi/15 bg-rice/70 text-sumi/65 hover:border-forest/30 hover:text-forest",
            )}
          >
            {option.label}
            {option.price > 0 ? (
              <span className="ml-1 tabular-nums opacity-70">
                +{formatPrice(option.price)}
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

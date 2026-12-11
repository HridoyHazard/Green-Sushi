"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Select } from "@/components/ui/select";
import type { TasteProfile } from "@/lib/types";
import {
  updateTasteAction,
  type AccountFormState,
} from "@/app/(site)/account/actions";

const OPTIONS = [
  { name: "veganOnly", label: "Vegan only", hint: "Hide everything that is not vegan." },
  {
    name: "glutenFreeOnly",
    label: "Gluten-free only",
    hint: "Hide dishes without a gluten-free mark.",
  },
  {
    name: "noRawFish",
    label: "No raw fish",
    hint: "Hide dishes marked as containing raw fish.",
  },
] as const;

export function TasteForm({ taste }: { taste: TasteProfile }) {
  const [state, formAction, pending] = useActionState<
    AccountFormState,
    FormData
  >(updateTasteAction, null);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div className="sm:max-w-[14rem]">
        <label className="field-label" htmlFor="taste-spice">
          Spice tolerance
        </label>
        <Select
          id="taste-spice"
          name="spice"
          defaultValue={taste.spice}
          aria-invalid={Boolean(state?.fieldErrors?.spice)}
        >
          <option value="">Anything goes</option>
          <option value="mild">Mild at most</option>
          <option value="medium">Up to medium</option>
          <option value="hot">Bring the heat</option>
        </Select>
        <FieldError message={state?.fieldErrors?.spice?.[0]} />
      </div>

      <fieldset className="space-y-2.5">
        <legend className="field-label">Always filter to</legend>
        {OPTIONS.map((option) => (
          <label
            key={option.name}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-sumi/10 p-3.5 has-[:checked]:border-forest/30 has-[:checked]:bg-sage/15"
          >
            <input
              type="checkbox"
              name={option.name}
              defaultChecked={taste[option.name]}
              className="mt-0.5 size-4 shrink-0 accent-forest"
            />
            <span>
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="block text-[11px] text-sumi/50">{option.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <p className="text-[11px] leading-5 text-sumi/50">
        Your picks on the home page and menu respect this, and checkout warns
        you if your basket contains something outside it. It never changes
        allergen information — always check the dish itself.
      </p>

      {state?.error ? (
        <p
          role="alert"
          className="rounded-xl border border-shiso/25 bg-shiso/[0.07] px-4 py-3 text-xs font-medium text-shiso"
        >
          {state.error}
        </p>
      ) : null}

      {state?.ok && state.message ? (
        <p className="flex items-center gap-2 rounded-xl border border-moss/20 bg-sage/15 px-4 py-3 text-xs font-medium text-moss">
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
          {state.message}
        </p>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            Saving…
          </>
        ) : (
          <>
            <Save aria-hidden="true" />
            Save taste profile
          </>
        )}
      </Button>
    </form>
  );
}

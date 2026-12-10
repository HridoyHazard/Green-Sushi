"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import type { CustomerProfile } from "@/lib/types";
import {
  updateProfileAction,
  type AccountFormState,
} from "@/app/(site)/account/actions";

export function ProfileForm({ profile }: { profile: CustomerProfile }) {
  const [state, formAction, pending] = useActionState<
    AccountFormState,
    FormData
  >(updateProfileAction, null);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="account-name">
            Full name
          </label>
          <Input
            id="account-name"
            name="name"
            autoComplete="name"
            defaultValue={profile.name}
            aria-invalid={Boolean(state?.fieldErrors?.name)}
          />
          <FieldError message={state?.fieldErrors?.name?.[0]} />
        </div>
        <div>
          <label className="field-label" htmlFor="account-phone">
            Phone
          </label>
          <Input
            id="account-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            defaultValue={profile.phone}
            aria-invalid={Boolean(state?.fieldErrors?.phone)}
          />
          <FieldError message={state?.fieldErrors?.phone?.[0]} />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="account-email">
          Email
        </label>
        <Input
          id="account-email"
          type="email"
          value={profile.email}
          readOnly
          className="bg-sumi/[0.035] text-sumi/55"
        />
        <p className="mt-1.5 text-[11px] text-sumi/45">
          This is your sign-in email. Contact the kitchen if it needs changing.
        </p>
      </div>

      <div>
        <label className="field-label" htmlFor="account-address">
          Delivery address <span className="font-normal text-sumi/40">(optional)</span>
        </label>
        <Input
          id="account-address"
          name="address"
          autoComplete="street-address"
          placeholder="House number, street, area"
          defaultValue={profile.address}
          aria-invalid={Boolean(state?.fieldErrors?.address)}
        />
        <FieldError message={state?.fieldErrors?.address?.[0]} />
      </div>

      <div className="sm:max-w-[12rem]">
        <label className="field-label" htmlFor="account-postcode">
          Postcode
        </label>
        <Input
          id="account-postcode"
          name="postcode"
          autoComplete="postal-code"
          placeholder="IP1 2AB"
          className="uppercase"
          defaultValue={profile.postcode}
          aria-invalid={Boolean(state?.fieldErrors?.postcode)}
        />
        <FieldError message={state?.fieldErrors?.postcode?.[0]} />
      </div>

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
            Save details
          </>
        )}
      </Button>
    </form>
  );
}

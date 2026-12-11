"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { COLLECTION_POINTS, WEEKDAY_NAMES } from "@/lib/constants";
import type { StandingOrder } from "@/lib/types";
import {
  saveStandingOrderAction,
  type AccountFormState,
} from "@/app/(site)/account/actions";

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function StandingOrderForm({
  standing,
  lastOrderId,
  lastOrderLabel,
}: {
  standing: StandingOrder;
  lastOrderId: string;
  lastOrderLabel: string;
}) {
  const [state, formAction, pending] = useActionState<
    AccountFormState,
    FormData
  >(saveStandingOrderAction, null);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="sourceOrderId" value={lastOrderId} />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="field-label" htmlFor="standing-weekday">
            Day
          </label>
          <Select
            id="standing-weekday"
            name="weekday"
            defaultValue={String(standing.weekday)}
            aria-invalid={Boolean(state?.fieldErrors?.weekday)}
          >
            {WEEKDAY_ORDER.map((day) => (
              <option key={day} value={day}>
                {WEEKDAY_NAMES[day]}
              </option>
            ))}
          </Select>
          <FieldError message={state?.fieldErrors?.weekday?.[0]} />
        </div>
        <div>
          <label className="field-label" htmlFor="standing-time">
            Time
          </label>
          <Input
            id="standing-time"
            name="time"
            type="time"
            defaultValue={standing.time}
            aria-invalid={Boolean(state?.fieldErrors?.time)}
          />
          <FieldError message={state?.fieldErrors?.time?.[0]} />
        </div>
        <div>
          <label className="field-label" htmlFor="standing-point">
            Collection point
          </label>
          <Select
            id="standing-point"
            name="collectionPointId"
            defaultValue={standing.collectionPointId}
            aria-invalid={Boolean(state?.fieldErrors?.collectionPointId)}
          >
            <option value="">Choose a point…</option>
            {COLLECTION_POINTS.map((point) => (
              <option key={point.id} value={point.id}>
                {point.label}
              </option>
            ))}
          </Select>
          <FieldError message={state?.fieldErrors?.collectionPointId?.[0]} />
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-sumi/10 p-3.5 has-[:checked]:border-forest/30 has-[:checked]:bg-sage/15">
        <input
          type="checkbox"
          name="active"
          defaultChecked={standing.active}
          className="mt-0.5 size-4 shrink-0 accent-forest"
        />
        <span>
          <span className="block text-sm font-semibold">Standing order on</span>
          <span className="block text-[11px] text-sumi/50">
            The box below is copied from {lastOrderLabel}. Save again after a
            new order to refresh it. Each week, one tap on your account loads
            it into checkout for you to confirm.
          </span>
        </span>
      </label>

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
            Save standing order
          </>
        )}
      </Button>
    </form>
  );
}

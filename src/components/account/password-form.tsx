"use client";

import { useActionState, useEffect, useRef } from "react";
import { CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import {
  changePasswordAction,
  type AccountFormState,
} from "@/app/(site)/account/actions";

export function PasswordForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<
    AccountFormState,
    FormData
  >(changePasswordAction, null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4" noValidate>
      <div>
        <label className="field-label" htmlFor="current-password">
          Current password
        </label>
        <Input
          id="current-password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(state?.fieldErrors?.currentPassword)}
        />
        <FieldError message={state?.fieldErrors?.currentPassword?.[0]} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="new-password">
            New password
          </label>
          <Input
            id="new-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={Boolean(state?.fieldErrors?.newPassword)}
          />
          <FieldError message={state?.fieldErrors?.newPassword?.[0]} />
        </div>
        <div>
          <label className="field-label" htmlFor="confirm-password">
            Confirm new password
          </label>
          <Input
            id="confirm-password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(state?.fieldErrors?.confirmPassword)}
          />
          <FieldError message={state?.fieldErrors?.confirmPassword?.[0]} />
        </div>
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

      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            Updating…
          </>
        ) : (
          <>
            <KeyRound aria-hidden="true" />
            Update password
          </>
        )}
      </Button>
    </form>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { ArrowRight, Loader2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Input } from "@/components/ui/input";
import { registerFormSchema } from "@/lib/validation";
import { safeCustomerNextPath } from "@/lib/utils";

type RegisterInput = z.input<typeof registerFormSchema>;
type RegisterValues = z.output<typeof registerFormSchema>;

export function CustomerRegisterForm({ next }: { next: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput, unknown, RegisterValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit(values: RegisterValues) {
    setServerError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) {
          for (const [path, messages] of Object.entries(data.fieldErrors)) {
            if (messages[0]) {
              setError(path as Parameters<typeof setError>[0], {
                message: messages[0],
              });
            }
          }
        }
        setServerError(data.error ?? "Could not create your account.");
        return;
      }

      router.replace(safeCustomerNextPath(next));
      router.refresh();
    } catch {
      setServerError("Could not reach the server. Try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="register-name">
            Full name
          </label>
          <Input
            id="register-name"
            autoComplete="name"
            placeholder="Your name"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          <FieldError message={errors.name?.message} />
        </div>
        <div>
          <label className="field-label" htmlFor="register-phone">
            Phone <span className="font-normal text-sumi/40">(optional)</span>
          </label>
          <Input
            id="register-phone"
            type="tel"
            autoComplete="tel"
            placeholder="07700 900000"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          <FieldError message={errors.phone?.message} />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="register-email">
          Email
        </label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="register-password">
            Password
          </label>
          <Input
            id="register-password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          <FieldError message={errors.password?.message} />
        </div>
        <div>
          <label className="field-label" htmlFor="register-confirm">
            Confirm password
          </label>
          <Input
            id="register-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat password"
            aria-invalid={Boolean(errors.confirmPassword)}
            {...register("confirmPassword")}
          />
          <FieldError message={errors.confirmPassword?.message} />
        </div>
      </div>

      {serverError ? (
        <p
          role="alert"
          className="rounded-xl border border-shiso/25 bg-shiso/[0.07] px-4 py-3 text-xs font-medium text-shiso"
        >
          {serverError}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            Creating your account…
          </>
        ) : (
          <>
            <UserPlus aria-hidden="true" />
            Create account
            <ArrowRight aria-hidden="true" />
          </>
        )}
      </Button>

      <p className="text-center text-[11px] leading-5 text-sumi/45">
        By creating an account you agree to our{" "}
        <Link href="/terms" className="font-semibold text-forest underline">
          terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="font-semibold text-forest underline">
          privacy notice
        </Link>
        . You&apos;ll need your account to place an order.
      </p>
    </form>
  );
}
